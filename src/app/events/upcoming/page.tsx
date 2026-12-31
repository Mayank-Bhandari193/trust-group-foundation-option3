import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getEvents } from "@/lib/cms";
import { buildBreadcrumbSchema, buildEventSchema, buildPageMetadata } from "@/lib/seo";
import { CalendarIcon, MapPinIcon } from "@/components/Icons";

export const metadata = buildPageMetadata({
  title: "Upcoming Events & Programmes — Trust Group Foundation",
  description:
    "View upcoming Trust Group Foundation events, workshops, women enterprise melas, and preventive healthcare camps across India.",
  path: "/events/upcoming",
  keywords: ["upcoming NGO events India", "Trust Group Foundation workshops", "health camps 2027"],
});

export default async function UpcomingEventsPage() {
  const events = await getEvents();
  const upcoming = events.filter((e) => e.status === "upcoming");

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Events & Activities", path: "/events" },
          { name: "Upcoming Events & Programmes", path: "/events/upcoming" },
        ])}
      />
      {upcoming.map((evt) => (
        <JsonLd key={evt.id} data={buildEventSchema(evt)} />
      ))}

      <PageHeader
        eyebrow="Events & Activities • Upcoming"
        title="Upcoming Events & Programmes"
        description="Join our upcoming roundtables, regional women's enterprise showcases, and community preventive health camps."
        breadcrumbs={[
          { label: "Events & Activities", href: "/events" },
          { label: "Upcoming Events & Programmes" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        {upcoming.map((evt) => (
          <article
            key={evt.id}
            className="grid gap-6 rounded border border-border-subtle bg-white p-6 md:grid-cols-12 md:items-center"
          >
            <div className="md:col-span-3 border-b md:border-b-0 md:border-r border-border-subtle pb-4 md:pb-0 md:pr-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                {evt.category}
              </span>
              <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#282828]">
                <CalendarIcon className="h-4 w-4 text-[#00b965]" />
                <span>{evt.date}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-[#555555]">
                <MapPinIcon className="h-4 w-4" />
                <span>{evt.location}</span>
              </div>
            </div>
            <div className="md:col-span-6">
              <h2 className="font-editorial text-xl font-bold text-[#282828]">
                <Link href={`/events/${evt.slug}`} className="hover:text-[#00b965]">
                  {evt.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm text-[#3f3f3f]">{evt.summary}</p>
            </div>
            <div className="md:col-span-3 flex flex-col items-start md:items-end gap-2">
              <p className="text-xs text-[#555555] md:text-right">{evt.registrationNote}</p>
              <Link
                href={`/events/${evt.slug}`}
                className="rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
              >
                View Event Details →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
