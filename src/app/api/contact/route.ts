import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, hasDatabaseConfigured, schema } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";

const contactSchema = z.object({
  type: z.enum(["enquiry", "career"]).optional().default("enquiry"),
  name: z.string().trim().min(2, "Please enter a valid full name (2–120 characters).").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  organisation: z.string().trim().max(160).optional().default(""),
  subject: z.string().trim().min(3, "Please provide a clear subject or role interest.").max(160),
  message: z.string().trim().min(10, "Message must be between 10 and 2000 characters.").max(2000),
  website: z.string().optional().default(""),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();

    // Silent drop if bot fills hidden honeypot field
    if (typeof rawBody?.website === "string" && rawBody.website.trim().length > 0) {
      return NextResponse.json({ ok: true, message: "Thank you. Your submission has been received." });
    }

    const parsed = contactSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Please check your details.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { type, name, email, organisation, subject, message } = parsed.data;
    const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    const referenceId = `TGF-${type.toUpperCase()}-${new Date().getFullYear()}-${suffix}`;

    if (hasDatabaseConfigured()) {
      await ensureDatabaseReady();
      const db = getDb();
      await db.insert(schema.enquiries).values({
        referenceId,
        type,
        name,
        email: email.toLowerCase(),
        organisation,
        subject,
        message,
        status: "new",
        adminNotes: "",
      });
    }

    return NextResponse.json({
      ok: true,
      referenceId,
      message:
        type === "career"
          ? "Thank you for your interest in joining Trust Group Foundation. Our People & Programmes team will review your note."
          : "Thank you for contacting Trust Group Foundation. Our team will respond within 2–3 working days.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
