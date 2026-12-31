import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getInsights, getSiteConfig } from "@/lib/cms";
import { buildBreadcrumbSchema, buildInsightArticleSchema, buildPageMetadata } from "@/lib/seo";
import { FileTextIcon } from "@/components/Icons";

export const metadata = buildPageMetadata({
  title: "Annual Impact Reports & Evaluations — Trust Group Foundation",
  description:
    "Access Trust Group Foundation's Annual Social Impact Reports and policy evaluations covering 42 operating districts in India.",
  path: "/impact/reports",
  keywords: ["Annual Social Impact Report India", "Trust Group Foundation reports", "CSR evaluation"],
});

export default async function ImpactReportsPage() {
  const [insights, siteConfig] = await Promise.all([getInsights(), getSiteConfig()]);
  const reports = insights.filter((i) => i.kind === "publication" || i.kind === "policy");

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Our Impact", path: "/impact" },
          { name: "Annual Impact Reports", path: "/impact/reports" },
        ])}
      />
      {reports.map((rep) => (
        <JsonLd key={rep.id} data={buildInsightArticleSchema(rep)} />
      ))}

      <PageHeader
        eyebrow="Our Impact • Reports"
        title="Annual Impact Reports"
        description="Published impact assessments, district outcome data, and policy briefs from Trust Group Foundation."
        breadcrumbs={[
          { label: "Our Impact", href: "/impact" },
          { label: "Annual Impact Reports" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="grid gap-6 md:grid-cols-2">
          {reports.map((rep) => (
            <article key={rep.id} className="rounded border border-border-subtle bg-white p-6 flex flex-col justify-between">
              <div className="flex items-start gap-4">
                <FileTextIcon className="h-6 w-6 shrink-0 text-[#00b965] mt-1" />
                <div>
                  <div className="text-xs font-semibold text-[#00b965] uppercase tracking-wider">
                    {rep.readTimeOrFormat} • {rep.date}
                  </div>
                  <h2 className="mt-1.5 font-editorial text-xl font-bold text-[#282828]">
                    <Link href={`/insights/${rep.slug}`} className="hover:text-[#00b965]">
                      {rep.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm text-[#3f3f3f]">{rep.summary}</p>
                </div>
              </div>
              <div className="mt-5 border-t border-border-subtle pt-4">
                <Link
                  href={`/insights/${rep.slug}`}
                  className="inline-block rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
                >
                  Open Full Report Page →
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="text-xs text-[#666666]">{siteConfig.verificationNotice}</p>
      </div>
    </>
  );
}
