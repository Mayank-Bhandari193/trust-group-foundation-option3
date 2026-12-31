import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { schema } from "@/db";
import { seedDatabase } from "@/db/bootstrap";
import { requireAdminApi } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdminApi({ superAdminOnly: true });
  if (!auth.ok) return auth.response;

  const { db, user } = auth;
  const [
    siteSettingsRows,
    cmsPagesRows,
    initiativesRows,
    eventsRows,
    storiesRows,
    insightsRows,
    mediaRows,
    galleryRows,
    disclosuresRows,
    enquiriesRows,
    auditRows,
  ] = await Promise.all([
    db.select().from(schema.siteSettings),
    db.select().from(schema.cmsPages),
    db.select().from(schema.initiatives),
    db.select().from(schema.events),
    db.select().from(schema.stories),
    db.select().from(schema.insights),
    db.select().from(schema.mediaItems),
    db.select().from(schema.galleryPhotos),
    db.select().from(schema.disclosures),
    db.select().from(schema.enquiries).orderBy(desc(schema.enquiries.createdAt)),
    db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt)).limit(100),
  ]);

  await logAudit(user, "EXPORT_BACKUP", "database", "full-snapshot", "Downloaded JSON backup");

  const backup = {
    exportedAt: new Date().toISOString(),
    exportedBy: user.email,
    schemaVersion: "option3-v1",
    data: {
      siteSettings: siteSettingsRows,
      cmsPages: cmsPagesRows,
      initiatives: initiativesRows,
      events: eventsRows,
      stories: storiesRows,
      insights: insightsRows,
      mediaItems: mediaRows,
      galleryPhotos: galleryRows,
      disclosures: disclosuresRows,
      enquiries: enquiriesRows,
      recentAuditLogs: auditRows,
    },
  };

  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="tgf-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}

export async function POST() {
  const auth = await requireAdminApi({ superAdminOnly: true });
  if (!auth.ok) return auth.response;

  await seedDatabase();
  await logAudit(auth.user, "VERIFY_SEED", "database", "seed", "Verified/re-seeded default CMS records");

  return NextResponse.json({ ok: true, message: "Database schema and default seed records verified." });
}
