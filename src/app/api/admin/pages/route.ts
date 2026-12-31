import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { buildSeoPayload, requireAdminApi } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";
import { revalidateCms } from "@/lib/cms";

const pageUpdateSchema = z.object({
  slug: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(200),
  eyebrow: z.string().trim().min(2).max(200),
  description: z.string().trim().min(5).max(1000),
  bodyJson: z.record(z.string(), z.unknown()),
  seoJson: z.object({
    pageTitle: z.string().optional(),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    focusKeyword: z.string().optional(),
    canonicalUrl: z.string().optional(),
    noIndex: z.boolean().optional(),
  }).optional(),
  isPublished: z.boolean().optional().default(true),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const pages = await auth.db.select().from(schema.cmsPages).orderBy(asc(schema.cmsPages.id));
  return NextResponse.json({ pages });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const parsed = pageUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid page update payload." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const [existing] = await auth.db
    .select()
    .from(schema.cmsPages)
    .where(eq(schema.cmsPages.slug, data.slug))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  const seoJson = buildSeoPayload(
    { ...existing.seoJson, ...data.seoJson },
    { title: data.title, slug: data.slug, description: data.description }
  );

  const [updated] = await auth.db
    .update(schema.cmsPages)
    .set({
      title: data.title,
      eyebrow: data.eyebrow,
      description: data.description,
      bodyJson: data.bodyJson,
      seoJson,
      isPublished: data.isPublished,
      updatedAt: new Date(),
    })
    .where(eq(schema.cmsPages.slug, data.slug))
    .returning();

  revalidateCms("pages", [
    "/about/story",
    "/about/vision-mission",
    "/about/approach",
    "/governance/csr-policy",
  ]);
  await logAudit(auth.user, "UPDATE_PAGE", "cms_page", data.slug, data.title);

  return NextResponse.json({ page: updated });
}
