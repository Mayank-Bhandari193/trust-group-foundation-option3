import Image from "next/image";
import Link from "next/link";
import { ImageSlider } from "@/components/ImageSlider";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getEvents } from "@/lib/cms";
import { buildBreadcrumbSchema, buildEventSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Event Highlights & Photo Gallery — Trust Group Foundation",
  description:
    "Browse concluded Trust Group Foundation conclaves, STEM olympiads, and field event photo highlights across India.",
  path: "/events/highlights",
  keywords: ["event highlights Trust Group Foundation", "STEM olympiad Udaipur", "Annual Impact Conclave"],
});

export default async function EventHighlightsPage() {
  const events = await getEvents();
  const past = events.filter((e) => e.status === "past");
  const sliderPhotos = events.map((e) => ({
    src: e.image,
    alt: e.seo.imageAlt || e.title,
    caption: `${e.title} — ${e.date} (${e.location})`,
    category: e.category,
    href: `/events/${e.slug}`,
  }));

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Events & Activities", path: "/events" },
          { name: "Event Highlights & Photo Gallery", path: "/events/highlights" },
        ])}
      />
      {past.map((evt) => (
        <JsonLd key={evt.id} data={buildEventSchema(evt)} />
      ))}

      <PageHeader
        eyebrow="Events & Activities • Highlights"
        title="Event Highlights & Photo Gallery"
        description="Summaries and field photography from concluded conclaves, school olympiads, and community dialogues."
        breadcrumbs={[
          { label: "Events & Activities", href: "/events" },
          { label: "Event Highlights & Photo Gallery" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        <ImageSlider photos={sliderPhotos} title="Event Photo Highlights Slider" />

        <div className="grid gap-6 md:grid-cols-2">
          {past.map((evt) => (
            <article key={evt.id} className="overflow-hidden rounded border border-border-subtle bg-white">
              <Link href={`/events/${evt.slug}`} className="block relative aspect-video bg-[#f2f2f2]">
                <Image
                  src={evt.image}
                  alt={evt.seo.imageAlt || evt.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </Link>
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#555555]">
                  <span className="font-semibold text-[#00b965]">{evt.date}</span>
                  <span>•</span>
                  <span>{evt.location}</span>
                </div>
                <h2 className="mt-2 font-editorial text-xl font-bold text-[#282828]">
                  <Link href={`/events/${evt.slug}`} className="hover:text-[#00b965]">
                    {evt.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-[#3f3f3f]">{evt.summary}</p>
                <Link
                  href={`/events/${evt.slug}`}
                  className="mt-4 inline-block rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
                >
                  Open Event Report →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
