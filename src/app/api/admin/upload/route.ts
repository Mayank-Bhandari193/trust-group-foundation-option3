import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { logAudit } from "@/lib/auth";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "video/mp4",
  "audio/mpeg",
]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "media").replace(/[^a-z0-9-_]/gi, "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Allowed: JPG, PNG, WebP, GIF, PDF, MP4, MP3." },
        { status: 400 }
      );
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "File exceeds 10 MB limit." }, { status: 400 });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const uniqueName = `${Date.now()}-${safeName}`;
    const blobPath = `${folder || "media"}/${uniqueName}`;

    if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
      const blob = await put(blobPath, file, {
        access: "public",
      });

      await logAudit(auth.user, "UPLOAD", "blob_file", blob.pathname, blob.url);
      return NextResponse.json({
        ok: true,
        url: blob.url,
        pathname: blob.pathname,
        contentType: file.type,
        size: file.size,
      });
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "BLOB_READ_WRITE_TOKEN is not configured on Vercel. Connect a Vercel Blob store in Project Storage.",
        },
        { status: 503 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", folder || "media");
    await mkdir(uploadDir, { recursive: true });
    const targetPath = path.join(uploadDir, uniqueName);
    const arrayBuffer = await file.arrayBuffer();
    await writeFile(targetPath, Buffer.from(arrayBuffer));

    const publicUrl = `/uploads/${folder || "media"}/${uniqueName}`;
    await logAudit(auth.user, "UPLOAD", "local_file", publicUrl, file.type);

    return NextResponse.json({
      ok: true,
      url: publicUrl,
      pathname: publicUrl,
      contentType: file.type,
      size: file.size,
    });
  } catch {
    return NextResponse.json({ error: "File upload failed." }, { status: 500 });
  }
}
