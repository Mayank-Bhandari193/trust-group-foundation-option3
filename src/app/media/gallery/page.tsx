import { ImageSlider } from "@/components/ImageSlider";
import { JsonLd } from "@/components/JsonLd";
import { MediaGallery } from "@/components/MediaGallery";
import { PageHeader } from "@/components/PageHeader";
import { getGalleryPhotos, getMediaItems } from "@/lib/cms";
import { buildBreadcrumbSchema, buildMediaArticleSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Multimedia Gallery — Still Photos, Videos & Podcasts",
  description:
    "Browse photo essays, documentary shorts, and field podcasts documenting Trust Group Foundation's social impact across India.",
  path: "/media/gallery",
  keywords: ["Trust Group Foundation gallery", "NGO documentary India", "field podcast"],
});

export default async function MediaGalleryPage() {
  const [mediaItems, galleryPhotos] = await Promise.all([getMediaItems(), getGalleryPhotos()]);
  const items = mediaItems.filter(
    (m) => m.kind === "still" || m.kind === "video" || m.kind === "podcast"
  );
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Press / Media", path: "/media" },
          { name: "Gallery", path: "/media/gallery" },
        ])}
      />
      {items.map((item) => (
        <JsonLd key={item.id} data={buildMediaArticleSchema(item)} />
      ))}

      <PageHeader
        eyebrow="Press / Media • Multimedia"
        title="Photo, Video & Podcast Gallery"
        description="Visual essays, short documentaries, and audio interviews with community educators and field teams."
        breadcrumbs={[
          { label: "Press / Media", href: "/media" },
          { label: "Gallery" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        <ImageSlider photos={galleryPhotos} title="Field Photography Slider" />
        <MediaGallery initialFilter="gallery-only" hideFilterBar mediaItems={mediaItems} />
      </div>
    </>
  );
}
