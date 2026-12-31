import { InsightsExplorer } from "@/components/InsightsExplorer";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getInsights } from "@/lib/cms";
import { buildBreadcrumbSchema, buildInsightArticleSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Publications — Annual Reports & Research Studies",
  description:
    "Read Trust Group Foundation's published annual social impact reports and field research across 42 Indian districts.",
  path: "/insights/publications",
  keywords: ["Trust Group Foundation publications", "CSR research India", "Annual Impact Report"],
});

export default async function PublicationsPage() {
  const insights = await getInsights();
  const pubs = insights.filter((i) => i.kind === "publication");
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Insight", path: "/insights" },
          { name: "Publications", path: "/insights/publications" },
        ])}
      />
      {pubs.map((p) => (
        <JsonLd key={p.id} data={buildInsightArticleSchema(p)} />
      ))}

      <PageHeader
        eyebrow="Insight • Publications"
        title="Research Publications & Reports"
        description="Annual impact reports, district evaluations, and long-form programme research."
        breadcrumbs={[
          { label: "Insight", href: "/insights" },
          { label: "Publications" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <InsightsExplorer initialTab="publication" hideTabs insights={insights} />
      </div>
    </>
  );
}
