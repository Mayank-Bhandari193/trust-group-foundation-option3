import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { INSIGHTS } from "@/data/foundation";
import { getInitiatives, getInsightBySlug, getInsights } from "@/lib/cms";
import {
  buildBreadcrumbSchema,
  buildInsightArticleSchema,
  buildPageMetadata,
} from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";
import { ArrowRightIcon, CheckCircleIcon, FileTextIcon } from "@/components/Icons";

export function generateStaticParams() {
  return INSIGHTS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const insight = await getInsightBySlug(slug);
  if (!insight) {
    return buildPageMetadata({
      title: "Insight Not Found",
      description: "Requested insight or publication could not be found.",
      path: "/insights",
    });
  }

  return buildPageMetadata({
    title: insight.seo.metaTitle || insight.title,
    description: insight.seo.metaDescription || insight.summary,
    path: `/insights/${insight.slug}`,
    keywords: [insight.seo.focusKeyword, insight.kind, "Trust Group Foundation"],
    canonicalUrl: insight.seo.canonicalUrl,
    noIndex: insight.seo.noIndex,
    ogType: "article",
  });
}

export default async function InsightDetailPage({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const [insight, allInitiatives, allInsights] = await Promise.all([
    getInsightBySlug(slug),
    getInitiatives(),
    getInsights(),
  ]);

  if (!insight) {
    notFound();
  }

  const relatedInitiatives = allInitiatives.filter((init) =>
    insight.relatedInitiativeSlugs.includes(init.slug)
  );
  const otherInsights = allInsights.filter((item) => item.slug !== insight.slug);

  return (
    <>
      <JsonLd data={buildInsightArticleSchema(insight)} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Insight", path: "/insights" },
          { name: insight.seo.pageTitle, path: `/insights/${insight.slug}` },
        ])}
      />

      <PageHeader
        eyebrow={`Insight • ${insight.kind.toUpperCase()} • ${insight.date}`}
        title={insight.title}
        description={insight.summary}
        breadcrumbs={[
          { label: "Insight", href: "/insights" },
          { label: insight.seo.pageTitle },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4 text-xs text-[#666666]">
          <div className="flex flex-wrap gap-4">
            <span>
              <strong className="text-[#282828]">Author:</strong> {insight.author}
            </span>
            <span>
              <strong className="text-[#282828]">Format:</strong> {insight.readTimeOrFormat}
            </span>
          </div>
          <div className="flex flex-wrap gap-4">
            <span>
              <strong className="text-[#282828]">Published:</strong>{" "}
              <time dateTime={insight.seo.publishedDate}>{insight.seo.publishedDate}</time>
            </span>
            <span>
              <strong className="text-[#282828]">Last Updated:</strong>{" "}
              <time dateTime={insight.seo.updatedDate}>{insight.seo.updatedDate}</time>
            </span>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          <article className="lg:col-span-8 space-y-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded border border-border-subtle bg-[#f2f2f2]">
              <Image
                src={insight.image}
                alt={insight.seo.imageAlt || insight.title}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
            </div>

            <div className="rounded border border-border-subtle bg-white p-6 sm:p-8 space-y-5">
              <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                Overview &amp; Field Findings
              </h2>
              {insight.body.map((paragraph) => (
                <p key={paragraph} className="text-base leading-relaxed text-[#3f3f3f]">
                  {paragraph}
                </p>
              ))}
              {insight.pdfUrl && (
                <div className="pt-2">
                  <a
                    href={insight.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#00b965] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
                  >
                    <FileTextIcon className="h-4 w-4" />
                    <span>Download PDF Document →</span>
                  </a>
                </div>
              )}
            </div>

            <section className="rounded border border-border-subtle bg-[#f8f5f0] p-6">
              <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                Key Takeaways
              </h2>
              <ul className="mt-4 space-y-3">
                {insight.keyTakeaways.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-[#3f3f3f]">
                    <CheckCircleIcon className="h-5 w-5 shrink-0 text-[#00b965] mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          </article>

          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded border border-border-subtle bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                <FileTextIcon className="h-4 w-4" />
                <span>Related Initiatives</span>
              </div>
              <ul className="mt-3 space-y-3">
                {relatedInitiatives.map((init) => (
                  <li key={init.slug} className="rounded border border-border-subtle p-3 hover:border-[#00b965] transition-colors">
                    <Link href={`/initiatives/${init.slug}`} className="block">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                        {init.category}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-[#282828] hover:text-[#00b965]">
                        {init.title}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded border border-border-subtle bg-white p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                More from Insights
              </div>
              <ul className="mt-3 space-y-3">
                {otherInsights.map((item) => (
                  <li key={item.slug} className="border-b border-border-subtle pb-3 last:border-b-0 last:pb-0">
                    <Link
                      href={`/insights/${item.slug}`}
                      className="text-sm font-semibold text-[#282828] hover:text-[#00b965]"
                    >
                      {item.title}
                    </Link>
                    <div className="mt-1 text-xs text-[#666666]">
                      {item.kind} • {item.date}
                    </div>
                  </li>
                ))}
              </ul>
              <Link
                href="/insights"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#00b965] hover:underline"
              >
                <span>Back to All Insights</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
