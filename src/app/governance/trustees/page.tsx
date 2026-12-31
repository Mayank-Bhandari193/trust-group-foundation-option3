import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getTrustees } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Board of Trustees — Independent Oversight",
  description:
    "Profiles and credentials of Trust Group Foundation's independent Board of Trustees overseeing strategy, audit compliance, and community programmes.",
  path: "/governance/trustees",
  keywords: ["Board of Trustees Trust Group Foundation", "NGO trustees India", "Audit Committee"],
});

export default async function TrusteesPage() {
  const trustees = await getTrustees();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Governance & Disclosures", path: "/governance" },
          { name: "Board of Trustees", path: "/governance/trustees" },
        ])}
      />

      <PageHeader
        eyebrow="Governance & Disclosures • Trustees"
        title="Board of Trustees"
        description="Independent trustees overseeing Foundation governance, financial stewardship, and programme ethics."
        breadcrumbs={[
          { label: "Governance & Disclosures", href: "/governance" },
          { label: "Board of Trustees" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="grid gap-6 md:grid-cols-2">
          {trustees.map((trustee) => (
            <article key={trustee.name} className="rounded border border-border-subtle bg-white p-6 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#00b965] text-white font-editorial text-lg font-bold">
                {trustee.name.charAt(0)}
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                  {trustee.role}
                </div>
                <h2 className="mt-1 font-editorial text-xl font-bold text-[#282828]">{trustee.name}</h2>
                <p className="mt-1 text-xs font-medium text-[#666666]">{trustee.credentials}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#3f3f3f]">{trustee.bio}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 border-t border-border-subtle pt-6">
          <Link
            href="/governance/disclosures"
            className="rounded-full bg-[#00b965] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
          >
            Next: Financial Statements &amp; Disclosures →
          </Link>
        </div>
      </div>
    </>
  );
}
