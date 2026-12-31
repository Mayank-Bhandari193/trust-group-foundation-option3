import { JsonLd } from "@/components/JsonLd";
import { MediaGallery } from "@/components/MediaGallery";
import { PageHeader } from "@/components/PageHeader";
import { getMediaItems } from "@/lib/cms";
import { buildBreadcrumbSchema, buildMediaArticleSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Latest News — Official Press Releases",
  description:
    "Read official press releases and programme expansion announcements from Trust Group Foundation across India.",
  path: "/media/news",
  keywords: ["Trust Group Foundation press releases", "NGO news India", "solar water villages news"],
});

export default async function LatestNewsPage() {
  const mediaItems = await getMediaItems();
  const items = mediaItems.filter((m) => m.kind === "news");
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Press / Media", path: "/media" },
          { name: "Latest News", path: "/media/news" },
        ])}
      />
      {items.map((item) => (
        <JsonLd key={item.id} data={buildMediaArticleSchema(item)} />
      ))}

      <PageHeader
        eyebrow="Press / Media • Latest News"
        title="Latest News & Press Releases"
        description="Official news updates and programme expansion releases from Trust Group Foundation."
        breadcrumbs={[
          { label: "Press / Media", href: "/media" },
          { label: "Latest News" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <MediaGallery initialFilter="news" hideFilterBar mediaItems={mediaItems} />
      </div>
    </>
  );
}
