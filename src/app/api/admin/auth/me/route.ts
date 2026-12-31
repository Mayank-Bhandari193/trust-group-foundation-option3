import { connection, NextResponse } from "next/server";
import { hasDatabaseConfigured } from "@/db";
import { getCurrentAdmin } from "@/lib/auth";

export async function GET() {
  await connection();
  const dbConfigured = hasDatabaseConfigured();
  const blobConfigured = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
  const user = dbConfigured ? await getCurrentAdmin() : null;

  return NextResponse.json({
    authenticated: Boolean(user),
    user,
    environment: {
      databaseConfigured: dbConfigured,
      blobConfigured,
      authSecretConfigured: Boolean(process.env.AUTH_SECRET?.trim()),
    },
  });
}
