import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { requireAdminApi } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";
import { revalidateCms } from "@/lib/cms";

const gallerySchema = z.object({
  src: z.string().trim().min(1),
  alt: z.string().trim().min(2).max(240),
  caption: z.string().trim().min(2).max(300),
  category: z.string().trim().min(2).max(80),
  href: z.string().trim().nullable().optional(),
  sortOrder: z.number().int().optional().default(0),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const rows = await auth.db
    .select()
    .from(schema.galleryPhotos)
    .orderBy(asc(schema.galleryPhotos.sortOrder), asc(schema.galleryPhotos.id));
  return NextResponse.json({ photos: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = gallerySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid gallery photo payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const [created] = await auth.db
    .insert(schema.galleryPhotos)
    .values({
      src: d.src,
      alt: d.alt,
      caption: d.caption,
      category: d.category,
      href: d.href || null,
      scope: "field_gallery",
      sortOrder: d.sortOrder,
    })
    .returning();

  revalidateCms("gallery", ["/", "/media/gallery"]);
  await logAudit(auth.user, "CREATE", "gallery_photo", String(created.id), created.caption);
  return NextResponse.json({ photo: created }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid photo id required." }, { status: 400 });
  }

  await auth.db.delete(schema.galleryPhotos).where(eq(schema.galleryPhotos.id, id));
  revalidateCms("gallery", ["/", "/media/gallery"]);
  await logAudit(auth.user, "DELETE", "gallery_photo", String(id));
  return NextResponse.json({ ok: true });
}
