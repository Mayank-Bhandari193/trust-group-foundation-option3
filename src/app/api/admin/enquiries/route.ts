import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { requireAdminApi } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";

const patchSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["new", "in_review", "resolved"]),
  adminNotes: z.string().max(1000).optional().default(""),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const rows = await auth.db
    .select()
    .from(schema.enquiries)
    .orderBy(desc(schema.enquiries.createdAt));
  return NextResponse.json({ enquiries: rows });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid enquiry update." }, { status: 400 });
  }

  const [updated] = await auth.db
    .update(schema.enquiries)
    .set({
      status: parsed.data.status,
      adminNotes: parsed.data.adminNotes,
      updatedAt: new Date(),
    })
    .where(eq(schema.enquiries.id, parsed.data.id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  await logAudit(auth.user, "UPDATE_ENQUIRY", "enquiry", updated.referenceId, updated.status);
  return NextResponse.json({ enquiry: updated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid enquiry id required." }, { status: 400 });
  }

  await auth.db.delete(schema.enquiries).where(eq(schema.enquiries.id, id));
  await logAudit(auth.user, "DELETE_ENQUIRY", "enquiry", String(id));
  return NextResponse.json({ ok: true });
}
