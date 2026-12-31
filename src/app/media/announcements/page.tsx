import { JsonLd } from "@/components/JsonLd";
import { MediaGallery } from "@/components/MediaGallery";
import { PageHeader } from "@/components/PageHeader";
import { getMediaItems } from "@/lib/cms";
import { buildBreadcrumbSchema, buildMediaArticleSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Official Announcements & Partner Calls — TGF",
  description:
    "View official announcements, NGO implementation partner calls, and institutional updates from Trust Group Foundation.",
  path: "/media/announcements",
  keywords: ["Trust Group Foundation announcements", "CSR-1 NGO partner call FY 2027-28"],
});

export default async function AnnouncementsPage() {
  const mediaItems = await getMediaItems();
  const items = mediaItems.filter((m) => m.kind === "announcement");
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Press / Media", path: "/media" },
          { name: "Announcements", path: "/media/announcements" },
        ])}
      />
      {items.map((item) => (
        <JsonLd key={item.id} data={buildMediaArticleSchema(item)} />
      ))}

      <PageHeader
        eyebrow="Press / Media • Announcements"
        title="Official Announcements"
        description="Public notices, calls for CSR-1 NGO partners, and programme invitations."
        breadcrumbs={[
          { label: "Press / Media", href: "/media" },
          { label: "Announcements" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <MediaGallery initialFilter="announcement" hideFilterBar mediaItems={mediaItems} />
      </div>
    </>
  );
}
