import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EVENTS } from "@/data/foundation";
import { getEventBySlug, getInitiativeBySlug } from "@/lib/cms";
import { buildBreadcrumbSchema, buildEventSchema, buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";
import { CalendarIcon, CheckCircleIcon, MapPinIcon } from "@/components/Icons";

export function generateStaticParams() {
  return EVENTS.map((evt) => ({ slug: evt.slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    return buildPageMetadata({
      title: "Event Not Found",
      description: "Requested event could not be found.",
      path: "/events",
    });
  }
  return buildPageMetadata({
    title: event.seo.metaTitle || event.title,
    description: event.seo.metaDescription || event.summary,
    path: `/events/${event.slug}`,
    keywords: [event.seo.focusKeyword, event.category, event.location],
    canonicalUrl: event.seo.canonicalUrl,
    noIndex: event.seo.noIndex,
    ogType: "article",
  });
}

export default async function EventDetailPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const relatedInitiative = await getInitiativeBySlug(event.relatedInitiativeSlug);

  return (
    <>
      <JsonLd data={buildEventSchema(event)} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Events & Activities", path: "/events" },
          { name: event.title, path: `/events/${event.slug}` },
        ])}
      />

      <PageHeader
        eyebrow={`Events & Activities • ${event.category}`}
        title={event.title}
        description={event.summary}
        breadcrumbs={[
          { label: "Events & Activities", href: "/events" },
          { label: event.title },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="relative aspect-[16/8] overflow-hidden rounded border border-border-subtle bg-[#f2f2f2]">
          <Image
            src={event.image}
            alt={event.seo.imageAlt || event.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 85vw"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 rounded border border-border-subtle bg-[#f8f5f0] p-5 text-sm">
          <span className="inline-flex items-center gap-2 font-semibold text-[#282828]">
            <CalendarIcon className="h-4 w-4 text-[#00b965]" />
            <time dateTime={event.isoDate}>{event.date}</time>
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-[#3f3f3f]">
            <MapPinIcon className="h-4 w-4 text-[#00b965]" />
            {event.location}
          </span>
          <span className="rounded-full bg-[#00b965] px-3 py-0.5 text-xs font-semibold text-white uppercase">
            {event.status}
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-8">
            <section className="rounded border border-border-subtle bg-white p-6 space-y-4">
              <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                Programme Overview
              </h2>
              {event.details.map((para) => (
                <p key={para} className="text-base leading-relaxed text-[#3f3f3f]">
                  {para}
                </p>
              ))}
            </section>

            <section className="rounded border border-border-subtle bg-white p-6">
              <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                Key Event Highlights
              </h2>
              <ul className="mt-4 space-y-3">
                {event.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-[#3f3f3f]">
                    <CheckCircleIcon className="h-5 w-5 shrink-0 text-[#00b965] mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded border border-border-subtle bg-[#f8f5f0] p-6">
              <h3 className="font-editorial text-xl font-bold text-[#282828]">
                Participation &amp; Registration
              </h3>
              <p className="mt-2 text-sm text-[#3f3f3f]">{event.registrationNote}</p>
              <Link
                href="/contact/enquiries"
                className="mt-4 inline-block rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
              >
                Enquire / Participate →
              </Link>
            </div>

            {relatedInitiative && (
              <div className="rounded border border-border-subtle bg-white p-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                  Connected Initiative
                </div>
                <h3 className="mt-1.5 font-editorial text-lg font-bold text-[#282828]">
                  {relatedInitiative.title}
                </h3>
                <p className="mt-2 text-sm text-[#3f3f3f]">{relatedInitiative.summary}</p>
                <Link
                  href={`/initiatives/${relatedInitiative.slug}`}
                  className="mt-3 inline-block text-xs font-semibold text-[#00b965] hover:underline"
                >
                  Open Initiative Page →
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}
