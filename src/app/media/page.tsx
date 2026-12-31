import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { MediaGallery } from "@/components/MediaGallery";
import { PageHeader } from "@/components/PageHeader";
import { getMediaItems } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Press / Media — Newsroom, Coverage & Multimedia Gallery",
  description:
    "Browse Trust Group Foundation press releases, external media coverage, official announcements, still photos, videos, and podcasts.",
  path: "/media",
  keywords: ["Trust Group Foundation media", "press releases NGO India", "CSR announcements"],
});

export default async function MediaPage() {
  const mediaItems = await getMediaItems();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Press / Media", path: "/media" },
        ])}
      />

      <PageHeader
        eyebrow="Press & Media"
        title="Newsroom, Announcements & Field Media"
        description="Official press releases, external media features, partner announcements, still photo essays, documentaries, and podcasts."
        breadcrumbs={[{ label: "Press / Media" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap gap-3">
          <Link href="/media/news" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Latest News Page →
          </Link>
          <Link href="/media/coverage" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Media Coverage Page →
          </Link>
          <Link href="/media/announcements" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Announcements Page →
          </Link>
          <Link href="/media/gallery" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Multimedia Gallery Page →
          </Link>
        </div>

        <MediaGallery mediaItems={mediaItems} />
      </div>
    </>
  );
}
