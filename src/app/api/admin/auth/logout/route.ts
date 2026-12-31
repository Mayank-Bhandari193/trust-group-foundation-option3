import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentAdmin, logAudit } from "@/lib/auth";

export async function POST() {
  const user = await getCurrentAdmin();
  if (user) {
    await logAudit(user, "LOGOUT", "admin_user", String(user.id), "Admin portal sign-out");
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
