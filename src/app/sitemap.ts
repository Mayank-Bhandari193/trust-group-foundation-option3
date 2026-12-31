import type { MetadataRoute } from "next";
import {
  getDisclosures,
  getEvents,
  getInitiatives,
  getInsights,
  getMediaItems,
  getSiteConfig,
  getStories,
} from "@/lib/cms";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, initiatives, events, stories, insights, mediaItems, disclosures] =
    await Promise.all([
      getSiteConfig(),
      getInitiatives(),
      getEvents(),
      getStories(),
      getInsights(),
      getMediaItems(),
      getDisclosures(),
    ]);

  const baseUrl = site.url;

  const staticRoutes = [
    "",
    "/about",
    "/about/story",
    "/about/vision-mission",
    "/about/leadership",
    "/about/approach",
    "/initiatives",
    "/events",
    "/events/upcoming",
    "/events/highlights",
    "/impact",
    "/impact/at-a-glance",
    "/impact/stories-of-change",
    "/impact/beneficiary-stories",
    "/impact/reports",
    "/insights",
    "/insights/publications",
    "/insights/blogs",
    "/insights/newsletter",
    "/insights/policy",
    "/media",
    "/media/news",
    "/media/coverage",
    "/media/announcements",
    "/media/gallery",
    "/governance",
    "/governance/csr-policy",
    "/governance/trustees",
    "/governance/disclosures",
    "/contact",
    "/contact/enquiries",
    "/contact/career",
    "/contact/location",
  ];

  const defaultLastModified = new Date("2026-12-30");

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: defaultLastModified,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));

  const safeDate = (value?: string) => {
    const parsed = value ? new Date(value) : defaultLastModified;
    return Number.isNaN(parsed.getTime()) ? defaultLastModified : parsed;
  };

  const initiativeEntries: MetadataRoute.Sitemap = initiatives
    .filter((item) => !item.seo.noIndex)
    .map((item) => ({
      url: `${baseUrl}/initiatives/${item.slug}`,
      lastModified: safeDate(item.seo.updatedDate),
      changeFrequency: "monthly",
      priority: 0.85,
    }));

  const eventEntries: MetadataRoute.Sitemap = events
    .filter((item) => !item.seo.noIndex)
    .map((item) => ({
      url: `${baseUrl}/events/${item.slug}`,
      lastModified: safeDate(item.seo.updatedDate),
      changeFrequency: "monthly",
      priority: 0.75,
    }));

  const storyEntries: MetadataRoute.Sitemap = stories
    .filter((item) => !item.seo.noIndex)
    .map((item) => ({
      url: `${baseUrl}/impact/stories/${item.slug}`,
      lastModified: safeDate(item.seo.updatedDate),
      changeFrequency: "monthly",
      priority: 0.75,
    }));

  const insightEntries: MetadataRoute.Sitemap = insights
    .filter((item) => !item.seo.noIndex)
    .map((item) => ({
      url: `${baseUrl}/insights/${item.slug}`,
      lastModified: safeDate(item.seo.updatedDate),
      changeFrequency: "monthly",
      priority: 0.75,
    }));

  const mediaEntries: MetadataRoute.Sitemap = mediaItems
    .filter((item) => !item.seo.noIndex)
    .map((item) => ({
      url: `${baseUrl}/media/${item.slug}`,
      lastModified: safeDate(item.seo.updatedDate),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  const disclosureEntries: MetadataRoute.Sitemap = disclosures
    .filter((item) => !item.seo.noIndex)
    .map((item) => ({
      url: `${baseUrl}/governance/disclosures/${item.slug}`,
      lastModified: safeDate(item.seo.updatedDate),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [
    ...staticEntries,
    ...initiativeEntries,
    ...eventEntries,
    ...storyEntries,
    ...insightEntries,
    ...mediaEntries,
    ...disclosureEntries,
  ];
}
