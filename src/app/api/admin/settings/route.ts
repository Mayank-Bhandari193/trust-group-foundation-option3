import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { schema } from "@/db";
import { requireAdminApi } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";
import { revalidateCms } from "@/lib/cms";

const ALLOWED_KEYS = new Set([
  "site_config",
  "home_seo",
  "hero_slides",
  "impact_metrics",
  "impact_dimensions",
  "pillar_breakdown",
  "state_reach",
  "general_faqs",
  "trustees",
]);

const putSchema = z.object({
  key: z.string().refine((k) => ALLOWED_KEYS.has(k), "Unsupported settings key."),
  valueJson: z.unknown(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const rows = await auth.db.select().from(schema.siteSettings);
  const settings: Record<string, unknown> = {};
  for (const row of rows) {
    settings[row.key] = row.valueJson;
  }

  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const parsed = putSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }

  const { key, valueJson } = parsed.data;
  const [existing] = await auth.db
    .select({ id: schema.siteSettings.id })
    .from(schema.siteSettings)
    .where(eq(schema.siteSettings.key, key))
    .limit(1);

  if (existing) {
    await auth.db
      .update(schema.siteSettings)
      .set({ valueJson, updatedAt: new Date() })
      .where(eq(schema.siteSettings.key, key));
  } else {
    await auth.db.insert(schema.siteSettings).values({ key, valueJson });
  }

  revalidateCms("settings", [
    "/",
    "/impact",
    "/impact/at-a-glance",
    "/governance",
    "/governance/trustees",
    "/about/leadership",
    "/contact",
    "/contact/location",
  ]);
  await logAudit(auth.user, "UPDATE_SETTING", "site_settings", key);

  return NextResponse.json({ ok: true });
}
