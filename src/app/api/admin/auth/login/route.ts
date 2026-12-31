import { NextResponse } from "next/server";
import { z } from "zod";
import { hasDatabaseConfigured } from "@/db";
import { authenticateAdminCredentials, logAudit, setSessionCookie } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export async function POST(request: Request) {
  if (!hasDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "DATABASE_URL is not configured yet. Please add Neon Postgres in Vercel Storage and redeploy.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials format." },
        { status: 400 }
      );
    }

    const user = await authenticateAdminCredentials(parsed.data.email, parsed.data.password);
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await setSessionCookie(user);
    await logAudit(user, "LOGIN", "admin_user", String(user.id), "Admin portal sign-in");

    return NextResponse.json({ ok: true, user });
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
