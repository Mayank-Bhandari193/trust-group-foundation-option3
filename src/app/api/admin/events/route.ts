import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { buildSeoPayload, requireAdminApi, slugify } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";
import { revalidateCms } from "@/lib/cms";

const eventSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z.string().trim().optional(),
  title: z.string().trim().min(2).max(200),
  date: z.string().trim().min(2).max(80),
  isoDate: z.string().trim().min(4).max(30),
  location: z.string().trim().min(2).max(160),
  status: z.enum(["upcoming", "past"]).default("upcoming"),
  category: z.string().trim().min(2).max(100),
  image: z.string().trim().min(1),
  relatedInitiativeSlug: z.string().trim().default("women-empowerment"),
  summary: z.string().trim().min(10).max(1000),
  registrationNote: z.string().trim().max(500).default(""),
  details: z.array(z.string().trim().min(1)).default([]),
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

  const rows = await auth.db.select().from(schema.events).orderBy(desc(schema.events.isoDate));
  return NextResponse.json({ events: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = eventSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid event data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  const seo = buildSeoPayload(d.seo, {
    title: d.title,
    slug,
    description: d.summary,
    schemaType: "Event",
  });

  const [created] = await auth.db
    .insert(schema.events)
    .values({
      slug,
      title: d.title,
      date: d.date,
      isoDate: d.isoDate,
      location: d.location,
      status: d.status,
      category: d.category,
      image: d.image,
      relatedInitiativeSlug: d.relatedInitiativeSlug,
      summary: d.summary,
      registrationNote: d.registrationNote,
      detailsJson: d.details,
      highlightsJson: d.highlights,
      seoJson: seo,
      isPublished: d.isPublished,
    })
    .returning();

  revalidateCms("events", [
    "/",
    "/events",
    "/events/upcoming",
    "/events/highlights",
    `/events/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "CREATE", "event", String(created.id), created.title);
  return NextResponse.json({ event: created }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = eventSchema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Valid event id and fields required." }, { status: 400 });
  }

  const d = parsed.data;
  const [existing] = await auth.db
    .select()
    .from(schema.events)
    .where(eq(schema.events.id, d.id!))
    .limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const slug = slugify(d.slug || existing.slug);
  const seo = buildSeoPayload(
    { ...existing.seoJson, ...d.seo },
    { title: d.title, slug, description: d.summary, schemaType: "Event" }
  );

  const [updated] = await auth.db
    .update(schema.events)
    .set({
      slug,
      title: d.title,
      date: d.date,
      isoDate: d.isoDate,
      location: d.location,
      status: d.status,
      category: d.category,
      image: d.image,
      relatedInitiativeSlug: d.relatedInitiativeSlug,
      summary: d.summary,
      registrationNote: d.registrationNote,
      detailsJson: d.details,
      highlightsJson: d.highlights,
      seoJson: seo,
      isPublished: d.isPublished,
      updatedAt: new Date(),
    })
    .where(eq(schema.events.id, d.id!))
    .returning();

  revalidateCms("events", [
    "/",
    "/events",
    "/events/upcoming",
    "/events/highlights",
    `/events/${slug}`,
    "/sitemap.xml",
  ]);
  await logAudit(auth.user, "UPDATE", "event", String(updated.id), updated.title);
  return NextResponse.json({ event: updated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid id required." }, { status: 400 });
  }

  await auth.db.delete(schema.events).where(eq(schema.events.id, id));
  revalidateCms("events", ["/", "/events", "/events/upcoming", "/events/highlights", "/sitemap.xml"]);
  await logAudit(auth.user, "DELETE", "event", String(id));
  return NextResponse.json({ ok: true });
}
