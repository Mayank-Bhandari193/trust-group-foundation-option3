import Link from "next/link";
import { ImpactDashboard } from "@/components/ImpactDashboard";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { StoriesExplorer } from "@/components/StoriesExplorer";
import {
  getImpactDimensions,
  getImpactMetrics,
  getInsights,
  getPillarBreakdown,
  getSiteConfig,
  getStateReach,
  getStories,
} from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { CheckCircleIcon, FileTextIcon } from "@/components/Icons";

export const metadata = buildPageMetadata({
  title: "Our Impact — Metrics, Stories & Annual Reports",
  description:
    "View Trust Group Foundation's impact dashboard, social impact metrics, stakeholder engagement, stories of change, beneficiary stories, and annual reports.",
  path: "/impact",
  keywords: ["Trust Group Foundation impact", "CSR outcomes India", "beneficiary stories"],
});

export default async function ImpactPage() {
  const [insights, dimensions, metrics, pillars, stateReach, stories, siteConfig] =
    await Promise.all([
      getInsights(),
      getImpactDimensions(),
      getImpactMetrics(),
      getPillarBreakdown(),
      getStateReach(),
      getStories(),
      getSiteConfig(),
    ]);
  const reports = insights.filter((i) => i.kind === "publication" || i.kind === "policy");

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Our Impact", path: "/impact" },
        ])}
      />

      <PageHeader
        eyebrow="Our Impact"
        title="Community Reach & Measurable Outcomes"
        description="Explore cumulative beneficiary reach, state-wise district presence, stories from the field, and annual social impact reports."
        breadcrumbs={[{ label: "Our Impact" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-wrap gap-3 border-b border-border-subtle pb-5">
          <Link
            href="/impact/at-a-glance"
            className="rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
          >
            Impact at a Glance →
          </Link>
          <Link
            href="/impact/stories-of-change"
            className="rounded-full border border-border-subtle bg-[#f8f5f0] px-5 py-2 text-xs font-semibold text-[#282828] hover:border-[#00b965]"
          >
            Stories of Change →
          </Link>
          <Link
            href="/impact/beneficiary-stories"
            className="rounded-full border border-border-subtle bg-[#f8f5f0] px-5 py-2 text-xs font-semibold text-[#282828] hover:border-[#00b965]"
          >
            Beneficiary Stories →
          </Link>
          <Link
            href="/impact/reports"
            className="rounded-full border border-border-subtle bg-[#f8f5f0] px-5 py-2 text-xs font-semibold text-[#282828] hover:border-[#00b965]"
          >
            Annual Impact Reports →
          </Link>
        </div>

        <section className="space-y-8">
          <ImpactDashboard metrics={metrics} pillars={pillars} stateReach={stateReach} />

          <div className="grid gap-6 md:grid-cols-2">
            {dimensions.map((dim) => (
              <article key={dim.title} className="rounded border border-border-subtle bg-white p-6">
                <h2 className="font-editorial text-xl font-bold text-[#282828]">{dim.title}</h2>
                <p className="mt-2 text-sm text-[#555555]">{dim.summary}</p>
                <ul className="mt-4 space-y-2 text-sm text-[#3f3f3f]">
                  {dim.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <CheckCircleIcon className="h-4 w-4 shrink-0 text-[#00b965] mt-1" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section>
          <StoriesExplorer stories={stories} />
        </section>

        <section className="rounded border border-border-subtle bg-[#f8f5f0] p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
            Annual Impact Reports
          </p>
          <h2 className="mt-1 font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
            Published Impact Studies &amp; Policy Briefs
          </h2>
          <div className="mt-7 grid gap-5 md:grid-cols-2">
            {reports.map((rep) => (
              <Link
                key={rep.id}
                href={`/insights/${rep.slug}`}
                className="flex items-start gap-4 rounded border border-border-subtle bg-white p-5 hover:border-[#00b965] transition-colors"
              >
                <FileTextIcon className="h-5 w-5 shrink-0 text-[#00b965] mt-1" />
                <div>
                  <div className="text-xs font-semibold text-[#666666]">
                    {rep.readTimeOrFormat} • {rep.date}
                  </div>
                  <h3 className="mt-1 font-editorial text-lg font-bold text-[#282828]">
                    {rep.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#3f3f3f]">{rep.summary}</p>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-5 text-xs text-[#666666]">{siteConfig.verificationNotice}</p>
        </section>
      </div>
    </>
  );
}
