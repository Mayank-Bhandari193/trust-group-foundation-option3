import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getCmsPage } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { CheckCircleIcon } from "@/components/Icons";

export async function generateMetadata() {
  const page = await getCmsPage("governance-csr-policy");
  return buildPageMetadata({
    title: page?.seoJson.metaTitle || "CSR Policy — Corporate Social Responsibility Framework",
    description:
      page?.seoJson.metaDescription ||
      "Read Trust Group Foundation's Corporate Social Responsibility (CSR) Policy covering Schedule VII focus areas, partner due diligence, and ethical governance.",
    path: "/governance/csr-policy",
    keywords: [
      page?.seoJson.focusKeyword || "CSR Policy Trust Group Foundation",
      "Schedule VII CSR India",
      "NGO partner due diligence",
    ],
  });
}

export default async function CsrPolicyPage() {
  const page = await getCmsPage("governance-csr-policy");
  const body = (page?.bodyJson ?? {}) as { clauses?: string[] };
  const clauses = body.clauses ?? [];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Governance & Disclosures", path: "/governance" },
          { name: "CSR Policy", path: "/governance/csr-policy" },
        ])}
      />

      <PageHeader
        eyebrow={page?.eyebrow || "Governance & Disclosures • CSR Policy"}
        title={page?.title || "Corporate Social Responsibility (CSR) Policy"}
        description={
          page?.description ||
          "Board-approved charter governing programme selection, grassroots partner due diligence, conflict-of-interest safeguards, and impact reporting."
        }
        breadcrumbs={[
          { label: "Governance & Disclosures", href: "/governance" },
          { label: "CSR Policy" },
        ]}
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <section className="rounded border border-border-subtle bg-white p-7 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
            Key Policy Pillars
          </h2>
          <ul className="mt-4 space-y-3">
            {clauses.map((clause) => (
              <li key={clause} className="flex items-start gap-3 text-sm leading-relaxed text-[#3f3f3f]">
                <CheckCircleIcon className="h-5 w-5 shrink-0 text-[#00b965] mt-0.5" />
                <span>{clause}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-wrap gap-4 border-t border-border-subtle pt-6">
          <Link
            href="/governance/trustees"
            className="rounded-full bg-[#00b965] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
          >
            Next: Board of Trustees →
          </Link>
          <Link
            href="/governance/disclosures"
            className="rounded-full border border-border-subtle px-6 py-2.5 text-sm font-semibold text-[#282828] hover:border-[#00b965]"
          >
            View Financial Disclosures
          </Link>
        </div>
      </div>
    </>
  );
}
