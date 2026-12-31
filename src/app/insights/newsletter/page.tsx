import { InsightsExplorer } from "@/components/InsightsExplorer";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getInsights } from "@/lib/cms";
import { buildBreadcrumbSchema, buildInsightArticleSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Newsletters — Quarterly Impact Dispatches",
  description:
    "Read quarterly impact dispatches and community programme updates from Trust Group Foundation across India.",
  path: "/insights/newsletter",
  keywords: ["Trust Group Foundation newsletter", "quarterly impact dispatch", "NGO newsletter India"],
});

export default async function NewsletterPage() {
  const insights = await getInsights();
  const newsletters = insights.filter((i) => i.kind === "newsletter");
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Insight", path: "/insights" },
          { name: "Newsletters", path: "/insights/newsletter" },
        ])}
      />
      {newsletters.map((n) => (
        <JsonLd key={n.id} data={buildInsightArticleSchema(n)} />
      ))}

      <PageHeader
        eyebrow="Insight • Newsletters"
        title="Quarterly Impact Dispatches"
        description="Seasonal updates from our watershed restoration sites, partner schools, and community health camps."
        breadcrumbs={[
          { label: "Insight", href: "/insights" },
          { label: "Newsletters" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <InsightsExplorer initialTab="newsletter" hideTabs insights={insights} />
      </div>
    </>
  );
}
