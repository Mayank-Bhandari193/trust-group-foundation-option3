import { count, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { schema } from "@/db";
import { requireAdminApi } from "@/lib/admin-api";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { db, user } = auth;

  const [
    [{ total: initiativesCount }],
    [{ total: eventsCount }],
    [{ total: storiesCount }],
    [{ total: insightsCount }],
    [{ total: mediaCount }],
    [{ total: galleryCount }],
    [{ total: disclosuresCount }],
    [{ total: pagesCount }],
    [{ total: enquiriesTotal }],
    [{ total: newEnquiriesCount }],
    [{ total: usersCount }],
    recentEnquiries,
    recentLogs,
  ] = await Promise.all([
    db.select({ total: count() }).from(schema.initiatives),
    db.select({ total: count() }).from(schema.events),
    db.select({ total: count() }).from(schema.stories),
    db.select({ total: count() }).from(schema.insights),
    db.select({ total: count() }).from(schema.mediaItems),
    db.select({ total: count() }).from(schema.galleryPhotos),
    db.select({ total: count() }).from(schema.disclosures),
    db.select({ total: count() }).from(schema.cmsPages),
    db.select({ total: count() }).from(schema.enquiries),
    db.select({ total: count() }).from(schema.enquiries).where(eq(schema.enquiries.status, "new")),
    db.select({ total: count() }).from(schema.adminUsers),
    db.select().from(schema.enquiries).orderBy(desc(schema.enquiries.createdAt)).limit(5),
    db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt)).limit(12),
  ]);

  return NextResponse.json({
    user,
    counts: {
      initiatives: Number(initiativesCount),
      events: Number(eventsCount),
      stories: Number(storiesCount),
      insights: Number(insightsCount),
      media: Number(mediaCount),
      gallery: Number(galleryCount),
      disclosures: Number(disclosuresCount),
      pages: Number(pagesCount),
      enquiriesTotal: Number(enquiriesTotal),
      newEnquiries: Number(newEnquiriesCount),
      adminUsers: Number(usersCount),
    },
    recentEnquiries,
    recentLogs,
    securityStatus: {
      databaseConnected: true,
      blobStorageConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim()),
      authSecretConfigured: Boolean(process.env.AUTH_SECRET?.trim()),
      httpsEnforced: process.env.NODE_ENV === "production",
    },
  });
}
