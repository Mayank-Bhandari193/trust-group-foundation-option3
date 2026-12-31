import { JsonLd } from "@/components/JsonLd";
import { MediaGallery } from "@/components/MediaGallery";
import { PageHeader } from "@/components/PageHeader";
import { getMediaItems } from "@/lib/cms";
import { buildBreadcrumbSchema, buildMediaArticleSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Media Coverage — External Features & Articles",
  description:
    "Explore external media features and articles covering Trust Group Foundation's community literacy and women's SHG programmes.",
  path: "/media/coverage",
  keywords: ["Trust Group Foundation media coverage", "SHG financial inclusion press"],
});

export default async function MediaCoveragePage() {
  const mediaItems = await getMediaItems();
  const items = mediaItems.filter((m) => m.kind === "media");
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Press / Media", path: "/media" },
          { name: "Media Coverage", path: "/media/coverage" },
        ])}
      />
      {items.map((item) => (
        <JsonLd key={item.id} data={buildMediaArticleSchema(item)} />
      ))}

      <PageHeader
        eyebrow="Press / Media • Coverage"
        title="Media Coverage"
        description="Independent editorial features and external coverage of our field work across India."
        breadcrumbs={[
          { label: "Press / Media", href: "/media" },
          { label: "Media Coverage" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <MediaGallery initialFilter="media" hideFilterBar mediaItems={mediaItems} />
      </div>
    </>
  );
}
