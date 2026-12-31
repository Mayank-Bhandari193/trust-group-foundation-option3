import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { buildSeoPayload, requireAdminApi, slugify } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";
import { revalidateCms } from "@/lib/cms";

const mediaSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z.string().trim().optional(),
  kind: z.enum(["news", "media", "announcement", "still", "video", "podcast"]).default("news"),
  title: z.string().trim().min(3).max(240),
  date: z.string().trim().min(2).max(80),
  sourceOrFormat: z.string().trim().min(2).max(120),
  image: z.string().trim().min(1),
  mediaUrl: z.string().trim().nullable().optional(),
  summary: z.string().trim().min(10).max(1000),
  body: z.array(z.string().trim().min(1)).default([]),
  relatedInitiativeSlug: z.string().trim().default("women-empowerment"),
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

  const rows = await auth.db.select().from(schema.mediaItems).orderBy(asc(schema.mediaItems.id));
  return NextResponse.json({ mediaItems: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = mediaSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid media item payload." },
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
  });

  const [created] = await auth.db
    .insert(schema.mediaItems)
    .values({
      slug,
      kind: d.kind,
      title: d.title,
      date: d.date,
      sourceOrFormat: d.sourceOrFormat,
      image: d.image,
      mediaUrl: d.mediaUrl || null,
      summary: d.summary,
      bodyJson: d.body,
      relatedInitiativeSlug: d.relatedInitiativeSlug,
      seoJson: seo,
      isPublished: d.isPublished,
    })
    .returning();

  revalidateCms("media", [
    "/media",
    "/media/news",
    "/media/coverage",
    "/media/announcements",
    "/media/gallery",
    `/media/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "CREATE", "media_item", String(created.id), `${d.kind}: ${created.title}`);
  return NextResponse.json({ mediaItem: created }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = mediaSchema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Valid media id and fields required." }, { status: 400 });
  }

  const d = parsed.data;
  const [existing] = await auth.db
    .select()
    .from(schema.mediaItems)
    .where(eq(schema.mediaItems.id, d.id!))
    .limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }

  const slug = slugify(d.slug || existing.slug);
  const seo = buildSeoPayload(
    { ...existing.seoJson, ...d.seo },
    { title: d.title, slug, description: d.summary, schemaType: "Article" }
  );

  const [updated] = await auth.db
    .update(schema.mediaItems)
    .set({
      slug,
      kind: d.kind,
      title: d.title,
      date: d.date,
      sourceOrFormat: d.sourceOrFormat,
      image: d.image,
      mediaUrl: d.mediaUrl || null,
      summary: d.summary,
      bodyJson: d.body,
      relatedInitiativeSlug: d.relatedInitiativeSlug,
      seoJson: seo,
      isPublished: d.isPublished,
      updatedAt: new Date(),
    })
    .where(eq(schema.mediaItems.id, d.id!))
    .returning();

  revalidateCms("media", [
    "/media",
    "/media/news",
    "/media/coverage",
    "/media/announcements",
    "/media/gallery",
    `/media/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "UPDATE", "media_item", String(updated.id), updated.title);
  return NextResponse.json({ mediaItem: updated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid id required." }, { status: 400 });
  }

  await auth.db.delete(schema.mediaItems).where(eq(schema.mediaItems.id, id));
  revalidateCms("media", ["/media", "/media/news", "/media/coverage", "/media/announcements", "/media/gallery", "/sitemap.xml"]);
  await logAudit(auth.user, "DELETE", "media_item", String(id));
  return NextResponse.json({ ok: true });
}
