import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { buildSeoPayload, requireAdminApi, slugify } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";
import { revalidateCms } from "@/lib/cms";

const insightSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z.string().trim().optional(),
  kind: z.enum(["publication", "blog", "newsletter", "policy"]).default("blog"),
  title: z.string().trim().min(3).max(240),
  date: z.string().trim().min(2).max(80),
  author: z.string().trim().min(2).max(160),
  readTimeOrFormat: z.string().trim().min(2).max(100),
  image: z.string().trim().min(1),
  pdfUrl: z.string().trim().nullable().optional(),
  summary: z.string().trim().min(10).max(1000),
  keyTakeaways: z.array(z.string().trim().min(1)).default([]),
  body: z.array(z.string().trim().min(1)).default([]),
  relatedInitiativeSlugs: z.array(z.string().trim().min(1)).default([]),
  isPublished: z.boolean().optional().default(true),
  seo: z
    .object({
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      focusKeyword: z.string().optional(),
      noIndex: z.boolean().optional(),
    })
    .optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const rows = await auth.db.select().from(schema.insights).orderBy(asc(schema.insights.id));
  return NextResponse.json({ insights: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = insightSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid insight data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  const seo = buildSeoPayload(d.seo, {
    title: d.title,
    slug,
    description: d.summary,
    schemaType: "Article",
    authorName: d.author,
  });

  const [created] = await auth.db
    .insert(schema.insights)
    .values({
      slug,
      kind: d.kind,
      title: d.title,
      date: d.date,
      author: d.author,
      readTimeOrFormat: d.readTimeOrFormat,
      image: d.image,
      pdfUrl: d.pdfUrl || null,
      summary: d.summary,
      keyTakeawaysJson: d.keyTakeaways,
      bodyJson: d.body,
      relatedInitiativeSlugsJson: d.relatedInitiativeSlugs,
      seoJson: seo,
      isPublished: d.isPublished,
    })
    .returning();

  revalidateCms("insights", [
    "/",
    "/insights",
    "/insights/blogs",
    "/insights/publications",
    "/insights/newsletter",
    "/insights/policy",
    "/impact",
    "/impact/reports",
    `/insights/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "CREATE", "insight", String(created.id), `${d.kind}: ${created.title}`);
  return NextResponse.json({ insight: created }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = insightSchema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Valid insight id and fields required." }, { status: 400 });
  }

  const d = parsed.data;
  const [existing] = await auth.db
    .select()
    .from(schema.insights)
    .where(eq(schema.insights.id, d.id!))
    .limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Insight not found." }, { status: 404 });
  }

  const slug = slugify(d.slug || existing.slug);
  const seo = buildSeoPayload(
    { ...existing.seoJson, ...d.seo },
    { title: d.title, slug, description: d.summary, schemaType: "Article", authorName: d.author }
  );

  const [updated] = await auth.db
    .update(schema.insights)
    .set({
      slug,
      kind: d.kind,
      title: d.title,
      date: d.date,
      author: d.author,
      readTimeOrFormat: d.readTimeOrFormat,
      image: d.image,
      pdfUrl: d.pdfUrl || null,
      summary: d.summary,
      keyTakeawaysJson: d.keyTakeaways,
      bodyJson: d.body,
      relatedInitiativeSlugsJson: d.relatedInitiativeSlugs,
      seoJson: seo,
      isPublished: d.isPublished,
      updatedAt: new Date(),
    })
    .where(eq(schema.insights.id, d.id!))
    .returning();

  revalidateCms("insights", [
    "/",
    "/insights",
    "/insights/blogs",
    "/insights/publications",
    "/insights/newsletter",
    "/insights/policy",
    "/impact",
    "/impact/reports",
    `/insights/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "UPDATE", "insight", String(updated.id), updated.title);
  return NextResponse.json({ insight: updated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid id required." }, { status: 400 });
  }

  await auth.db.delete(schema.insights).where(eq(schema.insights.id, id));
  revalidateCms("insights", ["/", "/insights", "/insights/blogs", "/insights/publications", "/insights/newsletter", "/insights/policy", "/impact/reports", "/sitemap.xml"]);
  await logAudit(auth.user, "DELETE", "insight", String(id));
  return NextResponse.json({ ok: true });
}
