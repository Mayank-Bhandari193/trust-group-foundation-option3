import crypto from "crypto";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { getDb, hasDatabaseConfigured, schema } from "@/db";
import type { AdminRole } from "@/db/schema";

const COOKIE_NAME = "tgf_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
}

interface SessionPayload extends SessionUser {
  exp: number;
}

function getAuthSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim() || process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable must be configured in production (min 16 chars).");
  }
  return "dev-only-insecure-secret-change-in-prod";
}

function signPayload(encodedPayload: string): string {
  return crypto.createHmac("sha256", getAuthSecret()).update(encodedPayload).digest("base64url");
}

export function createSessionToken(user: SessionUser): string {
  const payload: SessionPayload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, providedSig] = token.split(".", 2);
  if (!encoded || !providedSig) return null;

  try {
    const expectedSig = signPayload(encoded);
    const a = Buffer.from(providedSig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const decoded = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = createSessionToken(user);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getCurrentAdmin(): Promise<SessionUser | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  const session = verifySessionToken(raw);
  if (!session) return null;

  if (!hasDatabaseConfigured()) {
    return session;
  }

  await ensureDatabaseReady();
  const db = getDb();
  const [dbUser] = await db
    .select({
      id: schema.adminUsers.id,
      email: schema.adminUsers.email,
      name: schema.adminUsers.name,
      role: schema.adminUsers.role,
      isActive: schema.adminUsers.isActive,
    })
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.id, session.id))
    .limit(1);

  if (!dbUser || !dbUser.isActive) {
    return null;
  }

  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
  };
}

export async function authenticateAdminCredentials(
  email: string,
  password: string
): Promise<SessionUser | null> {
  await ensureDatabaseReady();
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();

  const [user] = await db
    .select()
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.email, normalizedEmail))
    .limit(1);

  if (!user || !user.isActive) {
    return null;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return null;
  }

  await db
    .update(schema.adminUsers)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(schema.adminUsers.id, user.id));

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

export async function logAudit(
  user: SessionUser | null,
  action: string,
  entityType: string,
  entityId: string,
  details = ""
): Promise<void> {
  if (!hasDatabaseConfigured()) return;
  try {
    const db = getDb();
    await db.insert(schema.auditLogs).values({
      userId: user?.id ?? null,
      userEmail: user?.email ?? "system",
      action,
      entityType,
      entityId,
      details,
    });
  } catch {
    // Audit logging should never crash the primary mutation
  }
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
