import { ImpactDashboard } from "@/components/ImpactDashboard";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import {
  getImpactDimensions,
  getImpactMetrics,
  getPillarBreakdown,
  getSiteConfig,
  getStateReach,
} from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { CheckCircleIcon } from "@/components/Icons";

export const metadata = buildPageMetadata({
  title: "Impact at a Glance — Social, Branding & Stakeholder Metrics",
  description:
    "Explore Trust Group Foundation's reach across 42 districts, social impact indicators, stakeholder partnerships, and beneficiary demographics.",
  path: "/impact/at-a-glance",
  keywords: ["Impact at a glance Trust Group Foundation", "CSR reach India", "42 districts impact"],
});

export default async function ImpactAtAGlancePage() {
  const [dimensions, metrics, pillars, stateReach, siteConfig] = await Promise.all([
    getImpactDimensions(),
    getImpactMetrics(),
    getPillarBreakdown(),
    getStateReach(),
    getSiteConfig(),
  ]);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Our Impact", path: "/impact" },
          { name: "Impact at a Glance", path: "/impact/at-a-glance" },
        ])}
      />

      <PageHeader
        eyebrow="Our Impact • Overview"
        title="Impact at a Glance"
        description="Key social impact numbers, stakeholder collaboration, and district-level reach across India."
        breadcrumbs={[
          { label: "Our Impact", href: "/impact" },
          { label: "Impact at a Glance" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <ImpactDashboard metrics={metrics} pillars={pillars} stateReach={stateReach} />

        <div className="grid gap-6 md:grid-cols-2">
          {dimensions.map((dim) => (
            <article key={dim.title} className="rounded border border-border-subtle bg-[#f8f5f0] p-6">
              <h2 className="font-editorial text-xl font-bold text-[#282828]">{dim.title}</h2>
              <p className="mt-2 text-sm text-[#3f3f3f]">{dim.summary}</p>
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

        <p className="text-xs text-[#666666]">{siteConfig.verificationNotice}</p>
      </div>
    </>
  );
}
