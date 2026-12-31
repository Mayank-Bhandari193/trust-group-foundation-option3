import Link from "next/link";
import { InsightsExplorer } from "@/components/InsightsExplorer";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getInsights } from "@/lib/cms";
import { buildBreadcrumbSchema, buildInsightArticleSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Insight — Publications, Blogs, Newsletters & Policy",
  description:
    "Read research publications, field blogs, quarterly newsletters, and policy recommendations from Trust Group Foundation.",
  path: "/insights",
  keywords: ["Trust Group Foundation insights", "social impact reports India", "CSR policy briefs"],
});

export default async function InsightsPage() {
  const insights = await getInsights();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Insight", path: "/insights" },
        ])}
      />
      {insights.map((item) => (
        <JsonLd key={item.id} data={buildInsightArticleSchema(item)} />
      ))}

      <PageHeader
        eyebrow="Insight"
        title="Publications, Field Blogs & Policy Perspectives"
        description="Open-access reports, practitioner essays, quarterly dispatches, and policy recommendations from our programme teams."
        breadcrumbs={[{ label: "Insight" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap gap-3">
          <Link href="/insights/publications" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Publications Page →
          </Link>
          <Link href="/insights/blogs" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Blogs Page →
          </Link>
          <Link href="/insights/newsletter" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Newsletters Page →
          </Link>
          <Link href="/insights/policy" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Policy &amp; Recommendations Page →
          </Link>
        </div>
        <InsightsExplorer insights={insights} />
      </div>
    </>
  );
}
