import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { CmsSeoFields } from "@/lib/seo";

export type AdminRole = "super_admin" | "editor";

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<AdminRole>().notNull().default("editor"),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  valueJson: jsonb("value_json").$type<unknown>().notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const cmsPages = pgTable("cms_pages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  section: text("section").notNull(),
  title: text("title").notNull(),
  eyebrow: text("eyebrow").notNull(),
  description: text("description").notNull(),
  bodyJson: jsonb("body_json").$type<Record<string, unknown>>().notNull(),
  seoJson: jsonb("seo_json").$type<CmsSeoFields>().notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const initiatives = pgTable("initiatives", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  shortTitle: text("short_title").notNull(),
  category: text("category").notNull(),
  image: text("image").notNull(),
  imageAlt: text("image_alt").notNull(),
  summary: text("summary").notNull(),
  socialIssue: text("social_issue").notNull(),
  objectivesJson: jsonb("objectives_json").$type<string[]>().notNull(),
  programmeMethodology: text("programme_methodology").notNull(),
  programmeDetailsJson: jsonb("programme_details_json").$type<string[]>().notNull(),
  geographicalCoverageJson: jsonb("geographical_coverage_json").$type<string[]>().notNull(),
  beneficiariesJson: jsonb("beneficiaries_json")
    .$type<{ targetGroup: string; reach: string; outcomes: string[] }>()
    .notNull(),
  mediaCaption: text("media_caption").notNull(),
  galleryJson: jsonb("gallery_json")
    .$type<{ src: string; alt: string; caption: string }[]>()
    .notNull(),
  relatedPublicationsJson: jsonb("related_publications_json")
    .$type<{ title: string; type: string; year: string; insightSlug?: string }[]>()
    .notNull(),
  relatedInsightSlugsJson: jsonb("related_insight_slugs_json").$type<string[]>().notNull(),
  faqsJson: jsonb("faqs_json").$type<{ question: string; answer: string }[]>().notNull(),
  seoJson: jsonb("seo_json").$type<CmsSeoFields>().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  date: text("date").notNull(),
  isoDate: text("iso_date").notNull(),
  location: text("location").notNull(),
  status: text("status").$type<"upcoming" | "past">().notNull().default("upcoming"),
  category: text("category").notNull(),
  image: text("image").notNull(),
  relatedInitiativeSlug: text("related_initiative_slug").notNull(),
  summary: text("summary").notNull(),
  registrationNote: text("registration_note").notNull(),
  detailsJson: jsonb("details_json").$type<string[]>().notNull(),
  highlightsJson: jsonb("highlights_json").$type<string[]>().notNull(),
  seoJson: jsonb("seo_json").$type<CmsSeoFields>().notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const stories = pgTable("stories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  type: text("type").$type<"story-of-change" | "beneficiary">().notNull().default("story-of-change"),
  name: text("name").notNull(),
  location: text("location").notNull(),
  initiative: text("initiative").notNull(),
  initiativeSlug: text("initiative_slug").notNull(),
  headline: text("headline").notNull(),
  quote: text("quote").notNull(),
  outcome: text("outcome").notNull(),
  image: text("image").notNull(),
  fullStoryJson: jsonb("full_story_json").$type<string[]>().notNull(),
  seoJson: jsonb("seo_json").$type<CmsSeoFields>().notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insights = pgTable("insights", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  kind: text("kind")
    .$type<"publication" | "blog" | "newsletter" | "policy">()
    .notNull()
    .default("blog"),
  title: text("title").notNull(),
  date: text("date").notNull(),
  author: text("author").notNull(),
  readTimeOrFormat: text("read_time_or_format").notNull(),
  image: text("image").notNull(),
  pdfUrl: text("pdf_url"),
  summary: text("summary").notNull(),
  keyTakeawaysJson: jsonb("key_takeaways_json").$type<string[]>().notNull(),
  bodyJson: jsonb("body_json").$type<string[]>().notNull(),
  relatedInitiativeSlugsJson: jsonb("related_initiative_slugs_json").$type<string[]>().notNull(),
  seoJson: jsonb("seo_json").$type<CmsSeoFields>().notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const mediaItems = pgTable("media_items", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  kind: text("kind")
    .$type<"news" | "media" | "announcement" | "still" | "video" | "podcast">()
    .notNull()
    .default("news"),
  title: text("title").notNull(),
  date: text("date").notNull(),
  sourceOrFormat: text("source_or_format").notNull(),
  image: text("image").notNull(),
  mediaUrl: text("media_url"),
  summary: text("summary").notNull(),
  bodyJson: jsonb("body_json").$type<string[]>().notNull(),
  relatedInitiativeSlug: text("related_initiative_slug").notNull(),
  seoJson: jsonb("seo_json").$type<CmsSeoFields>().notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const galleryPhotos = pgTable("gallery_photos", {
  id: serial("id").primaryKey(),
  src: text("src").notNull(),
  alt: text("alt").notNull(),
  caption: text("caption").notNull(),
  category: text("category").notNull(),
  href: text("href"),
  scope: text("scope").$type<"field_gallery" | "event_highlight">().notNull().default("field_gallery"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const disclosures = pgTable("disclosures", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  period: text("period").notNull(),
  format: text("format").notNull(),
  pdfUrl: text("pdf_url"),
  summary: text("summary").notNull(),
  highlightsJson: jsonb("highlights_json").$type<string[]>().notNull(),
  seoJson: jsonb("seo_json").$type<CmsSeoFields>().notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  referenceId: text("reference_id").notNull().unique(),
  type: text("type").$type<"enquiry" | "career">().notNull().default("enquiry"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  organisation: text("organisation").notNull().default(""),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").$type<"new" | "in_review" | "resolved">().notNull().default("new"),
  adminNotes: text("admin_notes").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  userEmail: text("user_email").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  details: text("details").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
