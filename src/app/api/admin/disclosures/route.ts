import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { buildSeoPayload, requireAdminApi, slugify } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";
import { revalidateCms } from "@/lib/cms";

const disclosureSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z.string().trim().optional(),
  title: z.string().trim().min(3).max(240),
  category: z.string().trim().min(2).max(120),
  period: z.string().trim().min(2).max(100),
  format: z.string().trim().min(2).max(80),
  pdfUrl: z.string().trim().nullable().optional(),
  summary: z.string().trim().min(10).max(1000),
  highlights: z.array(z.string().trim().min(1)).default([]),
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

  const rows = await auth.db.select().from(schema.disclosures).orderBy(asc(schema.disclosures.id));
  return NextResponse.json({ disclosures: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = disclosureSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid disclosure payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  const seo = buildSeoPayload(d.seo, {
    title: d.title,
    slug,
    description: d.summary,
    schemaType: "WebPage",
  });

  const [created] = await auth.db
    .insert(schema.disclosures)
    .values({
      slug,
      title: d.title,
      category: d.category,
      period: d.period,
      format: d.format,
      pdfUrl: d.pdfUrl || null,
      summary: d.summary,
      highlightsJson: d.highlights,
      seoJson: seo,
      isPublished: d.isPublished,
    })
    .returning();

  revalidateCms("disclosures", [
    "/governance",
    "/governance/disclosures",
    `/governance/disclosures/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "CREATE", "disclosure", String(created.id), created.title);
  return NextResponse.json({ disclosure: created }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = disclosureSchema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Valid disclosure id and fields required." }, { status: 400 });
  }

  const d = parsed.data;
  const [existing] = await auth.db
    .select()
    .from(schema.disclosures)
    .where(eq(schema.disclosures.id, d.id!))
    .limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Disclosure not found." }, { status: 404 });
  }

  const slug = slugify(d.slug || existing.slug);
  const seo = buildSeoPayload(
    { ...existing.seoJson, ...d.seo },
    { title: d.title, slug, description: d.summary, schemaType: "WebPage" }
  );

  const [updated] = await auth.db
    .update(schema.disclosures)
    .set({
      slug,
      title: d.title,
      category: d.category,
      period: d.period,
      format: d.format,
      pdfUrl: d.pdfUrl || null,
      summary: d.summary,
      highlightsJson: d.highlights,
      seoJson: seo,
      isPublished: d.isPublished,
      updatedAt: new Date(),
    })
    .where(eq(schema.disclosures.id, d.id!))
    .returning();

  revalidateCms("disclosures", [
    "/governance",
    "/governance/disclosures",
    `/governance/disclosures/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "UPDATE", "disclosure", String(updated.id), updated.title);
  return NextResponse.json({ disclosure: updated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid id required." }, { status: 400 });
  }

  await auth.db.delete(schema.disclosures).where(eq(schema.disclosures.id, id));
  revalidateCms("disclosures", ["/governance", "/governance/disclosures", "/sitemap.xml"]);
  await logAudit(auth.user, "DELETE", "disclosure", String(id));
  return NextResponse.json({ ok: true });
}
