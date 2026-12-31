import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { buildSeoPayload, requireAdminApi, slugify } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";
import { revalidateCms } from "@/lib/cms";

const storySchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z.string().trim().optional(),
  type: z.enum(["story-of-change", "beneficiary"]).default("story-of-change"),
  name: z.string().trim().min(2).max(160),
  location: z.string().trim().min(2).max(160),
  initiative: z.string().trim().min(2).max(160),
  initiativeSlug: z.string().trim().min(2).max(120),
  headline: z.string().trim().min(5).max(240),
  quote: z.string().trim().min(10).max(1000),
  outcome: z.string().trim().min(5).max(500),
  image: z.string().trim().min(1),
  fullStory: z.array(z.string().trim().min(1)).default([]),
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

  const rows = await auth.db.select().from(schema.stories).orderBy(asc(schema.stories.id));
  return NextResponse.json({ stories: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = storySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid story payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const slug = slugify(d.slug || `${d.name}-${d.headline}`);
  const seo = buildSeoPayload(d.seo, {
    title: d.headline,
    slug,
    description: d.outcome,
    schemaType: "Article",
  });

  const [created] = await auth.db
    .insert(schema.stories)
    .values({
      slug,
      type: d.type,
      name: d.name,
      location: d.location,
      initiative: d.initiative,
      initiativeSlug: d.initiativeSlug,
      headline: d.headline,
      quote: d.quote,
      outcome: d.outcome,
      image: d.image,
      fullStoryJson: d.fullStory,
      seoJson: seo,
      isPublished: d.isPublished,
    })
    .returning();

  revalidateCms("stories", [
    "/",
    "/impact",
    "/impact/stories-of-change",
    "/impact/beneficiary-stories",
    `/impact/stories/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "CREATE", "story", String(created.id), created.headline);
  return NextResponse.json({ story: created }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = storySchema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Valid story id and fields required." }, { status: 400 });
  }

  const d = parsed.data;
  const [existing] = await auth.db
    .select()
    .from(schema.stories)
    .where(eq(schema.stories.id, d.id!))
    .limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Story not found." }, { status: 404 });
  }

  const slug = slugify(d.slug || existing.slug);
  const seo = buildSeoPayload(
    { ...existing.seoJson, ...d.seo },
    { title: d.headline, slug, description: d.outcome, schemaType: "Article" }
  );

  const [updated] = await auth.db
    .update(schema.stories)
    .set({
      slug,
      type: d.type,
      name: d.name,
      location: d.location,
      initiative: d.initiative,
      initiativeSlug: d.initiativeSlug,
      headline: d.headline,
      quote: d.quote,
      outcome: d.outcome,
      image: d.image,
      fullStoryJson: d.fullStory,
      seoJson: seo,
      isPublished: d.isPublished,
      updatedAt: new Date(),
    })
    .where(eq(schema.stories.id, d.id!))
    .returning();

  revalidateCms("stories", [
    "/",
    "/impact",
    "/impact/stories-of-change",
    "/impact/beneficiary-stories",
    `/impact/stories/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "UPDATE", "story", String(updated.id), updated.headline);
  return NextResponse.json({ story: updated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid id required." }, { status: 400 });
  }

  await auth.db.delete(schema.stories).where(eq(schema.stories.id, id));
  revalidateCms("stories", ["/", "/impact", "/impact/stories-of-change", "/impact/beneficiary-stories", "/sitemap.xml"]);
  await logAudit(auth.user, "DELETE", "story", String(id));
  return NextResponse.json({ ok: true });
}
