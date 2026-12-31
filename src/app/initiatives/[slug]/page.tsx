import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { INITIATIVES } from "@/data/foundation";
import { getEvents, getInitiativeBySlug, getInsights } from "@/lib/cms";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildInitiativeArticleSchema,
  buildPageMetadata,
} from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ImageSlider } from "@/components/ImageSlider";
import { ArrowRightIcon, CalendarIcon, CheckCircleIcon, FileTextIcon, MapPinIcon } from "@/components/Icons";

export function generateStaticParams() {
  return INITIATIVES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps<"/initiatives/[slug]">) {
  const { slug } = await params;
  const initiative = await getInitiativeBySlug(slug);
  if (!initiative) {
    return buildPageMetadata({
      title: "Initiative Not Found",
      description: "Requested initiative could not be found.",
      path: "/initiatives",
    });
  }
  return buildPageMetadata({
    title: initiative.seo.metaTitle || initiative.title,
    description: initiative.seo.metaDescription || initiative.summary,
    path: `/initiatives/${initiative.slug}`,
    keywords: [initiative.seo.focusKeyword, initiative.title, initiative.category],
    canonicalUrl: initiative.seo.canonicalUrl,
    noIndex: initiative.seo.noIndex,
    ogType: "article",
  });
}

export default async function InitiativeDetailPage({ params }: PageProps<"/initiatives/[slug]">) {
  const { slug } = await params;
  const [initiative, allInsights, allEvents] = await Promise.all([
    getInitiativeBySlug(slug),
    getInsights(),
    getEvents(),
  ]);

  if (!initiative) {
    notFound();
  }

  const relatedInsights = allInsights.filter((ins) =>
    initiative.relatedInsightSlugs.includes(ins.slug)
  );
  const relatedEvents = allEvents.filter((evt) => evt.relatedInitiativeSlug === initiative.slug);
  const galleryPhotos =
    initiative.galleryPhotos && initiative.galleryPhotos.length > 0
      ? initiative.galleryPhotos
      : [{ src: initiative.image, alt: initiative.imageAlt, caption: initiative.mediaCaption }];

  return (
    <>
      <JsonLd data={buildInitiativeArticleSchema(initiative)} />
      <JsonLd data={buildFaqSchema(initiative.faqs)} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Our Initiatives", path: "/initiatives" },
          { name: initiative.shortTitle, path: `/initiatives/${initiative.slug}` },
        ])}
      />

      <PageHeader
        eyebrow={`Our Initiatives • ${initiative.category}`}
        title={initiative.title}
        description={initiative.summary}
        breadcrumbs={[
          { label: "Our Initiatives", href: "/initiatives" },
          { label: initiative.shortTitle },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4 text-xs text-[#666666]">
          <span>
            <strong className="text-[#282828]">Programme Lead:</strong> {initiative.seo.authorName}
          </span>
          <span>
            <strong className="text-[#282828]">Last Updated:</strong>{" "}
            <time dateTime={initiative.seo.updatedDate}>{initiative.seo.updatedDate}</time>
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-8">
            <section className="rounded border border-border-subtle bg-white p-6">
              <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                The Social Issue Addressed
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#3f3f3f]">{initiative.socialIssue}</p>
            </section>

            <section className="rounded border border-border-subtle bg-white p-6">
              <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                Programme Objectives
              </h2>
              <ul className="mt-4 space-y-3">
                {initiative.objectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-3 text-sm leading-relaxed text-[#3f3f3f]">
                    <CheckCircleIcon className="h-5 w-5 shrink-0 text-[#00b965] mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded border border-border-subtle bg-white p-6">
              <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                Programme Description &amp; Methodology
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#3f3f3f]">
                {initiative.programmeMethodology}
              </p>
              <ul className="mt-4 space-y-2.5 list-disc pl-5 text-sm leading-relaxed text-[#3f3f3f]">
                {initiative.programmeDetails.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </section>

            <section className="rounded border border-border-subtle bg-white p-6">
              <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                Target Beneficiaries &amp; Measured Outcomes
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded border border-border-subtle bg-[#f8f5f0] p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
                    Primary Target Group
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#282828]">
                    {initiative.beneficiariesAndOutcomes.targetGroup}
                  </div>
                </div>
                <div className="rounded border border-border-subtle bg-[#f8f5f0] p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
                    Cumulative Reach
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#00b965]">
                    {initiative.beneficiariesAndOutcomes.reach}
                  </div>
                </div>
              </div>
              <ul className="mt-5 space-y-2 text-sm text-[#3f3f3f]">
                {initiative.beneficiariesAndOutcomes.outcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-2.5">
                    <CheckCircleIcon className="h-4 w-4 shrink-0 text-[#00b965] mt-1" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded border border-border-subtle bg-white p-6">
              <ImageSlider photos={galleryPhotos} title="Field Documentation Gallery" />
            </section>

            <section className="space-y-4">
              <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                Frequently Asked Questions
              </h2>
              <FaqAccordion faqs={initiative.faqs} />
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="overflow-hidden rounded border border-border-subtle bg-white">
              <div className="relative aspect-[16/10] bg-[#f2f2f2]">
                <Image
                  src={initiative.image}
                  alt={initiative.seo.imageAlt || initiative.imageAlt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 33vw"
                />
              </div>
              <div className="p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                  Field Photo
                </div>
                <p className="mt-1 text-xs text-[#555555]">{initiative.mediaCaption}</p>
              </div>
            </div>

            <div className="rounded border border-border-subtle bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                <MapPinIcon className="h-4 w-4" />
                <span>Geographical Coverage</span>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-[#282828]">
                {initiative.geographicalCoverage.map((geo) => (
                  <li key={geo} className="rounded bg-[#f8f5f0] px-3 py-2 font-medium">
                    {geo}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded border border-border-subtle bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                <FileTextIcon className="h-4 w-4" />
                <span>Related Reports &amp; Insights</span>
              </div>
              <ul className="mt-3 space-y-3">
                {relatedInsights.map((ins) => (
                  <li key={ins.slug} className="rounded border border-border-subtle p-3 hover:border-[#00b965] transition-colors">
                    <Link href={`/insights/${ins.slug}`} className="block">
                      <div className="text-sm font-semibold text-[#282828] hover:text-[#00b965]">
                        {ins.title}
                      </div>
                      <div className="mt-1 text-xs text-[#666666]">
                        {ins.readTimeOrFormat} • {ins.date}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {relatedEvents.length > 0 && (
              <div className="rounded border border-border-subtle bg-white p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                  <CalendarIcon className="h-4 w-4" />
                  <span>Related Events</span>
                </div>
                <ul className="mt-3 space-y-3">
                  {relatedEvents.map((evt) => (
                    <li key={evt.id} className="rounded border border-border-subtle p-3 hover:border-[#00b965] transition-colors">
                      <Link href={`/events/${evt.slug}`} className="block">
                        <div className="text-xs font-semibold text-[#00b965]">
                          {evt.date} • {evt.location}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[#282828]">{evt.title}</div>
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#00b965]">
                          <span>Open Event Page</span>
                          <ArrowRightIcon className="h-3 w-3" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded bg-[#282828] p-6 text-white">
              <h3 className="font-editorial text-xl font-bold">Partner on this Initiative</h3>
              <p className="mt-2 text-sm text-[#d9d9d9]">
                Schools, gram panchayats, and registered NGOs can request programme collaboration.
              </p>
              <Link
                href="/contact/enquiries"
                className="mt-4 inline-block rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
              >
                Submit Partnership Enquiry
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
