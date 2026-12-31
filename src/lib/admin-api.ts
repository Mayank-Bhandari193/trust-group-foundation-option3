import { connection, NextResponse } from "next/server";
import { getDb, hasDatabaseConfigured } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { getCurrentAdmin, type SessionUser } from "@/lib/auth";
import type { CmsSeoFields } from "@/lib/seo";

export async function requireAdminApi(options?: { superAdminOnly?: boolean }): Promise<
  | { ok: true; user: SessionUser; db: ReturnType<typeof getDb> }
  | { ok: false; response: NextResponse }
> {
  await connection();
  if (!hasDatabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Database is not configured. Connect Neon Postgres (DATABASE_URL) in Vercel." },
        { status: 503 }
      ),
    };
  }

  await ensureDatabaseReady();
  const user = await getCurrentAdmin();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }

  if (options?.superAdminOnly && user.role !== "super_admin") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Super Admin permission required." }, { status: 403 }),
    };
  }

  return { ok: true, user, db: getDb() };
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export function buildSeoPayload(
  input: Partial<CmsSeoFields> | undefined,
  fallback: {
    title: string;
    slug: string;
    description: string;
    schemaType?: CmsSeoFields["schemaType"];
    authorName?: string;
    imageAlt?: string;
  }
): CmsSeoFields {
  const today = new Date().toISOString().slice(0, 10);
  return {
    pageTitle: input?.pageTitle?.trim() || fallback.title,
    slug: input?.slug?.trim() || fallback.slug,
    metaTitle: input?.metaTitle?.trim() || fallback.title,
    metaDescription: input?.metaDescription?.trim() || fallback.description.slice(0, 160),
    focusKeyword: input?.focusKeyword?.trim() || fallback.title.toLowerCase(),
    imageAlt: input?.imageAlt?.trim() || fallback.imageAlt || fallback.title,
    schemaType: input?.schemaType || fallback.schemaType || "WebPage",
    authorName: input?.authorName?.trim() || fallback.authorName || "Trust Group Foundation",
    publishedDate: input?.publishedDate?.trim() || today,
    updatedDate: today,
    canonicalUrl: input?.canonicalUrl?.trim() || undefined,
    noIndex: Boolean(input?.noIndex),
  };
}
