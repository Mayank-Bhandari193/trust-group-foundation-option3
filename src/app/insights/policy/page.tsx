import { InsightsExplorer } from "@/components/InsightsExplorer";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getInsights } from "@/lib/cms";
import { buildBreadcrumbSchema, buildInsightArticleSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Policy & Recommendations — Research Briefs",
  description:
    "Explore policy briefs and recommendations from Trust Group Foundation on digital financial safety and grassroots community resilience.",
  path: "/insights/policy",
  keywords: ["Trust Group Foundation policy briefs", "rural SHG digital safety policy", "CSR policy recommendations"],
});

export default async function PolicyPage() {
  const insights = await getInsights();
  const policies = insights.filter((i) => i.kind === "policy");
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Insight", path: "/insights" },
          { name: "Policy & Recommendations", path: "/insights/policy" },
        ])}
      />
      {policies.map((p) => (
        <JsonLd key={p.id} data={buildInsightArticleSchema(p)} />
      ))}

      <PageHeader
        eyebrow="Insight • Policy & Recommendations"
        title="Policy Briefs & Recommendations"
        description="Evidence-based policy notes shared with state livelihood missions, academic partners, and civic institutions."
        breadcrumbs={[
          { label: "Insight", href: "/insights" },
          { label: "Policy & Recommendations" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <InsightsExplorer initialTab="policy" hideTabs insights={insights} />
      </div>
    </>
  );
}
