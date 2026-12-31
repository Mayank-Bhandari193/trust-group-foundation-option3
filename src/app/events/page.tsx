import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getEvents } from "@/lib/cms";
import { buildBreadcrumbSchema, buildEventSchema, buildPageMetadata } from "@/lib/seo";
import { CalendarIcon, MapPinIcon } from "@/components/Icons";

export const metadata = buildPageMetadata({
  title: "Events & Activities — Community Calendar & Highlights",
  description:
    "Explore upcoming Trust Group Foundation community events, policy roundtables, health camps, and past event highlights across India.",
  path: "/events",
  keywords: ["Trust Group Foundation events", "NGO events India", "community workshops"],
});

export default async function EventsPage() {
  const events = await getEvents();
  const upcoming = events.filter((e) => e.status === "upcoming");
  const past = events.filter((e) => e.status === "past");

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Events & Activities", path: "/events" },
        ])}
      />
      {upcoming.map((evt) => (
        <JsonLd key={evt.id} data={buildEventSchema(evt)} />
      ))}

      <PageHeader
        eyebrow="Events & Activities"
        title="Community Calendar & Field Gatherings"
        description="Browse upcoming policy roundtables, enterprise showcases, and health screening camps, or view highlights from concluded programmes."
        breadcrumbs={[{ label: "Events & Activities" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-wrap gap-3 border-b border-border-subtle pb-5">
          <Link
            href="/events/upcoming"
            className="rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
          >
            Upcoming Events Page →
          </Link>
          <Link
            href="/events/highlights"
            className="rounded-full border border-border-subtle bg-[#f8f5f0] px-5 py-2 text-xs font-semibold text-[#282828] hover:border-[#00b965]"
          >
            Event Highlights &amp; Photo Gallery →
          </Link>
        </div>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
              Upcoming Events &amp; Programmes
            </h2>
            <Link href="/events/upcoming" className="text-sm font-semibold text-[#00b965] hover:underline">
              View Dedicated Page →
            </Link>
          </div>
          <div className="space-y-4">
            {upcoming.map((evt) => (
              <article
                key={evt.id}
                className="grid gap-6 rounded border border-border-subtle bg-white p-5 md:grid-cols-12 md:items-center"
              >
                <Link href={`/events/${evt.slug}`} className="relative md:col-span-3 aspect-[16/10] overflow-hidden rounded bg-[#f2f2f2]">
                  <Image
                    src={evt.image}
                    alt={evt.seo.imageAlt || evt.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                </Link>
                <div className="md:col-span-6">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                    {evt.category}
                  </span>
                  <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-[#555555]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#282828]">
                      <CalendarIcon className="h-3.5 w-3.5 text-[#00b965]" />
                      {evt.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPinIcon className="h-3.5 w-3.5" />
                      {evt.location}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-editorial text-xl font-bold text-[#282828]">
                    <Link href={`/events/${evt.slug}`} className="hover:text-[#00b965]">
                      {evt.title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-sm text-[#3f3f3f]">{evt.summary}</p>
                </div>
                <div className="md:col-span-3 flex flex-col items-start md:items-end gap-2">
                  <Link
                    href={`/events/${evt.slug}`}
                    className="rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
                  >
                    Open Event Page →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
              Event Highlights &amp; Photo Gallery
            </h2>
            <Link href="/events/highlights" className="text-sm font-semibold text-[#00b965] hover:underline">
              View Dedicated Page →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {past.map((evt) => (
              <article
                key={evt.id}
                className="overflow-hidden rounded border border-border-subtle bg-white"
              >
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
                  <h3 className="mt-2 font-editorial text-xl font-bold text-[#282828]">
                    <Link href={`/events/${evt.slug}`} className="hover:text-[#00b965]">
                      {evt.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-[#3f3f3f]">{evt.summary}</p>
                  <Link
                    href={`/events/${evt.slug}`}
                    className="mt-4 inline-block text-xs font-semibold text-[#00b965] hover:underline"
                  >
                    Read Full Highlights →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
