import { asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import {
  DISCLOSURES,
  EVENTS,
  GENERAL_FAQS,
  HOME_SEO,
  IMPACT_DIMENSIONS,
  IMPACT_METRICS,
  INITIATIVES,
  INSIGHTS,
  MEDIA_ITEMS,
  SITE_CONFIG,
  STORIES,
  TRUSTEES,
  type DisclosureDocument,
  type EventItem,
  type ImpactDimension,
  type ImpactMetric,
  type Initiative,
  type InsightItem,
  type MediaItem,
  type StoryItem,
  type TrusteeProfile,
} from "@/data/foundation";
import {
  FIELD_GALLERY_SLIDES,
  HERO_SLIDES,
  INITIATIVE_GALLERIES,
} from "@/data/gallery";
import type { HeroSlide } from "@/components/HeroSlider";
import type { SliderPhoto } from "@/components/ImageSlider";
import { getDb, hasDatabaseConfigured, schema } from "@/db";
import {
  DEFAULT_CMS_PAGES,
  DEFAULT_PILLAR_BREAKDOWN,
  DEFAULT_STATE_REACH,
  ensureDatabaseReady,
} from "@/db/bootstrap";
import type { CmsSeoFields } from "./seo";

export type ExtendedInsightItem = InsightItem & { pdfUrl?: string | null };
export type ExtendedMediaItem = MediaItem & { mediaUrl?: string | null };
export type ExtendedDisclosureDocument = DisclosureDocument & { pdfUrl?: string | null };
export type ExtendedInitiative = Initiative & { galleryPhotos?: SliderPhoto[] };

export interface PillarBreakdownItem {
  id: string;
  label: string;
  beneficiaries: number;
  target: number;
  states: string;
  highlight: string;
}

export interface StateReachItem {
  state: string;
  districts: number;
  share: number;
}

export interface CmsPageRecord {
  slug: string;
  section: string;
  title: string;
  eyebrow: string;
  description: string;
  bodyJson: Record<string, unknown>;
  seoJson: CmsSeoFields;
  isPublished: boolean;
}

export const CMS_TAGS = {
  settings: "cms-settings",
  pages: "cms-pages",
  initiatives: "cms-initiatives",
  events: "cms-events",
  stories: "cms-stories",
  insights: "cms-insights",
  media: "cms-media",
  gallery: "cms-gallery",
  disclosures: "cms-disclosures",
} as const;

export function revalidateCms(tag: keyof typeof CMS_TAGS, paths: string[] = ["/"]) {
  revalidateTag(CMS_TAGS[tag], { expire: 0 });
  for (const p of paths) {
    revalidatePath(p);
  }
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  "use cache";
  cacheTag(CMS_TAGS.settings);
  cacheLife("hours");

  if (!hasDatabaseConfigured()) {
    return fallback;
  }

  try {
    await ensureDatabaseReady();
    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.siteSettings)
      .where(eq(schema.siteSettings.key, key))
      .limit(1);
    return (row?.valueJson as T | undefined) ?? fallback;
  } catch {
    return fallback;
  }
}

export async function getSiteConfig() {
  return getSetting("site_config", SITE_CONFIG);
}

export async function getHomeSeo() {
  return getSetting("home_seo", HOME_SEO);
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  return getSetting("hero_slides", HERO_SLIDES);
}

export async function getImpactMetrics(): Promise<ImpactMetric[]> {
  return getSetting("impact_metrics", IMPACT_METRICS);
}

export async function getImpactDimensions(): Promise<ImpactDimension[]> {
  return getSetting("impact_dimensions", IMPACT_DIMENSIONS);
}

export async function getPillarBreakdown(): Promise<PillarBreakdownItem[]> {
  return getSetting("pillar_breakdown", DEFAULT_PILLAR_BREAKDOWN);
}

export async function getStateReach(): Promise<StateReachItem[]> {
  return getSetting("state_reach", DEFAULT_STATE_REACH);
}

export async function getGeneralFaqs(): Promise<{ question: string; answer: string }[]> {
  return getSetting("general_faqs", GENERAL_FAQS);
}

export async function getTrustees(): Promise<TrusteeProfile[]> {
  return getSetting("trustees", TRUSTEES);
}

export async function getCmsPage(slug: string): Promise<CmsPageRecord | null> {
  "use cache";
  cacheTag(CMS_TAGS.pages);
  cacheLife("hours");

  const fallback = DEFAULT_CMS_PAGES.find((p) => p.slug === slug);
  const fallbackRecord: CmsPageRecord | null = fallback
    ? { ...fallback, isPublished: true }
    : null;

  if (!hasDatabaseConfigured()) {
    return fallbackRecord;
  }

  try {
    await ensureDatabaseReady();
    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.cmsPages)
      .where(eq(schema.cmsPages.slug, slug))
      .limit(1);

    if (!row) return fallbackRecord;
    return {
      slug: row.slug,
      section: row.section,
      title: row.title,
      eyebrow: row.eyebrow,
      description: row.description,
      bodyJson: row.bodyJson,
      seoJson: row.seoJson,
      isPublished: row.isPublished,
    };
  } catch {
    return fallbackRecord;
  }
}

export async function getInitiatives(): Promise<ExtendedInitiative[]> {
  "use cache";
  cacheTag(CMS_TAGS.initiatives);
  cacheLife("hours");

  const fallback: ExtendedInitiative[] = INITIATIVES.map((item) => ({
    ...item,
    galleryPhotos: INITIATIVE_GALLERIES[item.slug] ?? [
      { src: item.image, alt: item.imageAlt, caption: item.mediaCaption },
    ],
  }));

  if (!hasDatabaseConfigured()) return fallback;

  try {
    await ensureDatabaseReady();
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.initiatives)
      .where(eq(schema.initiatives.isPublished, true))
      .orderBy(asc(schema.initiatives.sortOrder), asc(schema.initiatives.id));

    if (rows.length === 0) return fallback;

    return rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      shortTitle: row.shortTitle,
      category: row.category,
      image: row.image,
      imageAlt: row.imageAlt,
      summary: row.summary,
      socialIssue: row.socialIssue,
      objectives: row.objectivesJson,
      programmeMethodology: row.programmeMethodology,
      programmeDetails: row.programmeDetailsJson,
      geographicalCoverage: row.geographicalCoverageJson,
      beneficiariesAndOutcomes: row.beneficiariesJson,
      mediaCaption: row.mediaCaption,
      galleryPhotos: row.galleryJson,
      relatedPublications: row.relatedPublicationsJson,
      relatedInsightSlugs: row.relatedInsightSlugsJson,
      faqs: row.faqsJson,
      seo: row.seoJson,
    }));
  } catch {
    return fallback;
  }
}

export async function getInitiativeBySlug(slug: string): Promise<ExtendedInitiative | null> {
  const all = await getInitiatives();
  return all.find((item) => item.slug === slug) ?? null;
}

export async function getEvents(): Promise<EventItem[]> {
  "use cache";
  cacheTag(CMS_TAGS.events);
  cacheLife("hours");

  if (!hasDatabaseConfigured()) return EVENTS;

  try {
    await ensureDatabaseReady();
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.events)
      .where(eq(schema.events.isPublished, true))
      .orderBy(desc(schema.events.isoDate), asc(schema.events.id));

    if (rows.length === 0) return EVENTS;

    return rows.map((row) => ({
      id: `evt-${row.id}`,
      slug: row.slug,
      title: row.title,
      date: row.date,
      isoDate: row.isoDate,
      location: row.location,
      status: row.status,
      category: row.category,
      image: row.image,
      relatedInitiativeSlug: row.relatedInitiativeSlug,
      summary: row.summary,
      registrationNote: row.registrationNote,
      details: row.detailsJson,
      highlights: row.highlightsJson,
      seo: row.seoJson,
    }));
  } catch {
    return EVENTS;
  }
}

export async function getEventBySlug(slug: string): Promise<EventItem | null> {
  const all = await getEvents();
  return all.find((e) => e.slug === slug) ?? null;
}

export async function getStories(): Promise<StoryItem[]> {
  "use cache";
  cacheTag(CMS_TAGS.stories);
  cacheLife("hours");

  if (!hasDatabaseConfigured()) return STORIES;

  try {
    await ensureDatabaseReady();
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.stories)
      .where(eq(schema.stories.isPublished, true))
      .orderBy(asc(schema.stories.id));

    if (rows.length === 0) return STORIES;

    return rows.map((row) => ({
      id: `story-${row.id}`,
      slug: row.slug,
      type: row.type,
      name: row.name,
      location: row.location,
      initiative: row.initiative,
      initiativeSlug: row.initiativeSlug,
      headline: row.headline,
      quote: row.quote,
      outcome: row.outcome,
      image: row.image,
      fullStory: row.fullStoryJson,
      seo: row.seoJson,
    }));
  } catch {
    return STORIES;
  }
}

export async function getStoryBySlug(slug: string): Promise<StoryItem | null> {
  const all = await getStories();
  return all.find((s) => s.slug === slug) ?? null;
}

export async function getInsights(): Promise<ExtendedInsightItem[]> {
  "use cache";
  cacheTag(CMS_TAGS.insights);
  cacheLife("hours");

  if (!hasDatabaseConfigured()) return INSIGHTS;

  try {
    await ensureDatabaseReady();
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.insights)
      .where(eq(schema.insights.isPublished, true))
      .orderBy(asc(schema.insights.id));

    if (rows.length === 0) return INSIGHTS;

    return rows.map((row) => ({
      id: `ins-${row.id}`,
      slug: row.slug,
      kind: row.kind,
      title: row.title,
      date: row.date,
      author: row.author,
      readTimeOrFormat: row.readTimeOrFormat,
      image: row.image,
      pdfUrl: row.pdfUrl,
      summary: row.summary,
      keyTakeaways: row.keyTakeawaysJson,
      body: row.bodyJson,
      relatedInitiativeSlugs: row.relatedInitiativeSlugsJson,
      seo: row.seoJson,
    }));
  } catch {
    return INSIGHTS;
  }
}

export async function getInsightBySlug(slug: string): Promise<ExtendedInsightItem | null> {
  const all = await getInsights();
  return all.find((i) => i.slug === slug) ?? null;
}

export async function getMediaItems(): Promise<ExtendedMediaItem[]> {
  "use cache";
  cacheTag(CMS_TAGS.media);
  cacheLife("hours");

  if (!hasDatabaseConfigured()) return MEDIA_ITEMS;

  try {
    await ensureDatabaseReady();
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.mediaItems)
      .where(eq(schema.mediaItems.isPublished, true))
      .orderBy(asc(schema.mediaItems.id));

    if (rows.length === 0) return MEDIA_ITEMS;

    return rows.map((row) => ({
      id: `med-${row.id}`,
      slug: row.slug,
      kind: row.kind,
      title: row.title,
      date: row.date,
      sourceOrFormat: row.sourceOrFormat,
      image: row.image,
      mediaUrl: row.mediaUrl,
      summary: row.summary,
      body: row.bodyJson,
      relatedInitiativeSlug: row.relatedInitiativeSlug,
      seo: row.seoJson,
    }));
  } catch {
    return MEDIA_ITEMS;
  }
}

export async function getMediaBySlug(slug: string): Promise<ExtendedMediaItem | null> {
  const all = await getMediaItems();
  return all.find((m) => m.slug === slug) ?? null;
}

export async function getGalleryPhotos(): Promise<SliderPhoto[]> {
  "use cache";
  cacheTag(CMS_TAGS.gallery);
  cacheLife("hours");

  if (!hasDatabaseConfigured()) return FIELD_GALLERY_SLIDES;

  try {
    await ensureDatabaseReady();
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.galleryPhotos)
      .orderBy(asc(schema.galleryPhotos.sortOrder), asc(schema.galleryPhotos.id));

    if (rows.length === 0) return FIELD_GALLERY_SLIDES;

    return rows.map((row) => ({
      src: row.src,
      alt: row.alt,
      caption: row.caption,
      category: row.category,
      href: row.href ?? undefined,
    }));
  } catch {
    return FIELD_GALLERY_SLIDES;
  }
}

export async function getDisclosures(): Promise<ExtendedDisclosureDocument[]> {
  "use cache";
  cacheTag(CMS_TAGS.disclosures);
  cacheLife("hours");

  if (!hasDatabaseConfigured()) return DISCLOSURES;

  try {
    await ensureDatabaseReady();
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.disclosures)
      .where(eq(schema.disclosures.isPublished, true))
      .orderBy(asc(schema.disclosures.id));

    if (rows.length === 0) return DISCLOSURES;

    return rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      category: row.category,
      period: row.period,
      format: row.format,
      pdfUrl: row.pdfUrl,
      summary: row.summary,
      highlights: row.highlightsJson,
      seo: row.seoJson,
    }));
  } catch {
    return DISCLOSURES;
  }
}

export async function getDisclosureBySlug(
  slug: string
): Promise<ExtendedDisclosureDocument | null> {
  const all = await getDisclosures();
  return all.find((d) => d.slug === slug) ?? null;
}
