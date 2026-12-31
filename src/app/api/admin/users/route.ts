import bcrypt from "bcryptjs";
import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { requireAdminApi } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  password: z.string().min(8, "Password must be at least 8 characters.").max(120),
  role: z.enum(["super_admin", "editor"]).default("editor"),
});

const patchUserSchema = z.object({
  id: z.number().int().positive(),
  role: z.enum(["super_admin", "editor"]).optional(),
  isActive: z.boolean().optional(),
  newPassword: z.string().min(8).max(120).optional(),
});

export async function GET() {
  const auth = await requireAdminApi({ superAdminOnly: true });
  if (!auth.ok) return auth.response;

  const users = await auth.db
    .select({
      id: schema.adminUsers.id,
      name: schema.adminUsers.name,
      email: schema.adminUsers.email,
      role: schema.adminUsers.role,
      isActive: schema.adminUsers.isActive,
      lastLoginAt: schema.adminUsers.lastLoginAt,
      createdAt: schema.adminUsers.createdAt,
    })
    .from(schema.adminUsers)
    .orderBy(asc(schema.adminUsers.id));

  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi({ superAdminOnly: true });
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid user details." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const [existing] = await auth.db
    .select({ id: schema.adminUsers.id })
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.email, email))
    .limit(1);

  if (existing) {
    return NextResponse.json({ error: "An admin account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const [created] = await auth.db
    .insert(schema.adminUsers)
    .values({
      name: parsed.data.name,
      email,
      passwordHash,
      role: parsed.data.role,
      isActive: true,
    })
    .returning({
      id: schema.adminUsers.id,
      name: schema.adminUsers.name,
      email: schema.adminUsers.email,
      role: schema.adminUsers.role,
      isActive: schema.adminUsers.isActive,
    });

  await logAudit(auth.user, "CREATE_USER", "admin_user", String(created.id), `${email} (${created.role})`);
  return NextResponse.json({ user: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi({ superAdminOnly: true });
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const { id, role, isActive, newPassword } = parsed.data;
  if (id === auth.user.id && isActive === false) {
    return NextResponse.json({ error: "You cannot deactivate your own active account." }, { status: 400 });
  }

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (role) updateData.role = role;
  if (typeof isActive === "boolean") updateData.isActive = isActive;
  if (newPassword) updateData.passwordHash = await bcrypt.hash(newPassword, 12);

  const [updated] = await auth.db
    .update(schema.adminUsers)
    .set(updateData)
    .where(eq(schema.adminUsers.id, id))
    .returning({
      id: schema.adminUsers.id,
      name: schema.adminUsers.name,
      email: schema.adminUsers.email,
      role: schema.adminUsers.role,
      isActive: schema.adminUsers.isActive,
    });

  if (!updated) {
    return NextResponse.json({ error: "Admin user not found." }, { status: 404 });
  }

  await logAudit(auth.user, "UPDATE_USER", "admin_user", String(id), updated.email);
  return NextResponse.json({ user: updated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi({ superAdminOnly: true });
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid user id is required." }, { status: 400 });
  }
  if (id === auth.user.id) {
    return NextResponse.json({ error: "You cannot delete your own active account." }, { status: 400 });
  }

  await auth.db.delete(schema.adminUsers).where(eq(schema.adminUsers.id, id));
  await logAudit(auth.user, "DELETE_USER", "admin_user", String(id));
  return NextResponse.json({ ok: true });
}
