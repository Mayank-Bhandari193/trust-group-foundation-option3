import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { buildSeoPayload, requireAdminApi, slugify } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";
import { revalidateCms } from "@/lib/cms";

const initiativeSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z.string().trim().optional(),
  title: z.string().trim().min(2).max(180),
  shortTitle: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(100),
  image: z.string().trim().min(1),
  imageAlt: z.string().trim().min(2).max(240).optional(),
  summary: z.string().trim().min(10).max(1000),
  socialIssue: z.string().trim().min(10).max(3000),
  objectives: z.array(z.string().trim().min(1)).default([]),
  programmeMethodology: z.string().trim().min(10).max(3000),
  programmeDetails: z.array(z.string().trim().min(1)).default([]),
  geographicalCoverage: z.array(z.string().trim().min(1)).default([]),
  targetGroup: z.string().trim().min(2).max(300),
  reach: z.string().trim().min(2).max(300),
  outcomes: z.array(z.string().trim().min(1)).default([]),
  mediaCaption: z.string().trim().max(300).optional().default(""),
  sortOrder: z.number().int().optional().default(0),
  isPublished: z.boolean().optional().default(true),
  seo: z
    .object({
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      focusKeyword: z.string().optional(),
      canonicalUrl: z.string().optional(),
      noIndex: z.boolean().optional(),
    })
    .optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const rows = await auth.db
    .select()
    .from(schema.initiatives)
    .orderBy(asc(schema.initiatives.sortOrder), asc(schema.initiatives.id));
  return NextResponse.json({ initiatives: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = initiativeSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid initiative data." },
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
    imageAlt: d.imageAlt || d.title,
  });

  const [created] = await auth.db
    .insert(schema.initiatives)
    .values({
      slug,
      title: d.title,
      shortTitle: d.shortTitle || d.title,
      category: d.category,
      image: d.image,
      imageAlt: d.imageAlt || d.title,
      summary: d.summary,
      socialIssue: d.socialIssue,
      objectivesJson: d.objectives,
      programmeMethodology: d.programmeMethodology,
      programmeDetailsJson: d.programmeDetails,
      geographicalCoverageJson: d.geographicalCoverage,
      beneficiariesJson: {
        targetGroup: d.targetGroup,
        reach: d.reach,
        outcomes: d.outcomes,
      },
      mediaCaption: d.mediaCaption || d.summary,
      galleryJson: [{ src: d.image, alt: d.imageAlt || d.title, caption: d.mediaCaption || d.summary }],
      relatedPublicationsJson: [],
      relatedInsightSlugsJson: [],
      faqsJson: [],
      seoJson: seo,
      sortOrder: d.sortOrder,
      isPublished: d.isPublished,
    })
    .returning();

  revalidateCms("initiatives", ["/", "/initiatives", `/initiatives/${slug}`, "/sitemap.xml"]);
  await logAudit(auth.user, "CREATE", "initiative", String(created.id), created.title);
  return NextResponse.json({ initiative: created }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = initiativeSchema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Valid initiative id and fields required." }, { status: 400 });
  }

  const d = parsed.data;
  const [existing] = await auth.db
    .select()
    .from(schema.initiatives)
    .where(eq(schema.initiatives.id, d.id!))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Initiative not found." }, { status: 404 });
  }

  const slug = slugify(d.slug || existing.slug);
  const seo = buildSeoPayload(
    { ...existing.seoJson, ...d.seo },
    { title: d.title, slug, description: d.summary, schemaType: "Article", imageAlt: d.imageAlt }
  );

  const [updated] = await auth.db
    .update(schema.initiatives)
    .set({
      slug,
      title: d.title,
      shortTitle: d.shortTitle || d.title,
      category: d.category,
      image: d.image,
      imageAlt: d.imageAlt || d.title,
      summary: d.summary,
      socialIssue: d.socialIssue,
      objectivesJson: d.objectives,
      programmeMethodology: d.programmeMethodology,
      programmeDetailsJson: d.programmeDetails,
      geographicalCoverageJson: d.geographicalCoverage,
      beneficiariesJson: {
        targetGroup: d.targetGroup,
        reach: d.reach,
        outcomes: d.outcomes,
      },
      mediaCaption: d.mediaCaption || existing.mediaCaption,
      seoJson: seo,
      sortOrder: d.sortOrder,
      isPublished: d.isPublished,
      updatedAt: new Date(),
    })
    .where(eq(schema.initiatives.id, d.id!))
    .returning();

  revalidateCms("initiatives", ["/", "/initiatives", `/initiatives/${slug}`, "/sitemap.xml"]);
  await logAudit(auth.user, "UPDATE", "initiative", String(updated.id), updated.title);
  return NextResponse.json({ initiative: updated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid id required." }, { status: 400 });
  }

  await auth.db.delete(schema.initiatives).where(eq(schema.initiatives.id, id));
  revalidateCms("initiatives", ["/", "/initiatives", "/sitemap.xml"]);
  await logAudit(auth.user, "DELETE", "initiative", String(id));
  return NextResponse.json({ ok: true });
}
