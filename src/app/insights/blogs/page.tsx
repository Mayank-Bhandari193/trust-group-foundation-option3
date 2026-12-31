import { InsightsExplorer } from "@/components/InsightsExplorer";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getInsights } from "@/lib/cms";
import { buildBreadcrumbSchema, buildInsightArticleSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Blogs — Field Insights & Social Sector Perspectives",
  description:
    "Read field blogs and practitioner essays from Trust Group Foundation on vernacular financial literacy and community engagement in India.",
  path: "/insights/blogs",
  keywords: ["Trust Group Foundation blogs", "financial literacy blog India", "social development essays"],
});

export default async function BlogsPage() {
  const insights = await getInsights();
  const blogs = insights.filter((i) => i.kind === "blog");
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Insight", path: "/insights" },
          { name: "Blogs", path: "/insights/blogs" },
        ])}
      />
      {blogs.map((b) => (
        <JsonLd key={b.id} data={buildInsightArticleSchema(b)} />
      ))}

      <PageHeader
        eyebrow="Insight • Blogs"
        title="Field Blogs & Practitioner Essays"
        description="First-hand observations and practical lessons from our community educators and field coordinators."
        breadcrumbs={[
          { label: "Insight", href: "/insights" },
          { label: "Blogs" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <InsightsExplorer initialTab="blog" hideTabs insights={insights} />
      </div>
    </>
  );
}
