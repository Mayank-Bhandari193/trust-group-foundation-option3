import Link from "next/link";
import { GovernanceDisclosures } from "@/components/GovernanceDisclosures";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getDisclosures, getTrustees } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Governance & Disclosures — CSR Policy, Trustees & Financials",
  description:
    "Review Trust Group Foundation's CSR Policy, Board of Trustees, and audited financial statements and statutory disclosures.",
  path: "/governance",
  keywords: ["Trust Group Foundation governance", "CSR Policy India", "Board of Trustees"],
});

export default async function GovernancePage() {
  const [trustees, disclosures] = await Promise.all([getTrustees(), getDisclosures()]);
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Governance & Disclosures", path: "/governance" },
        ])}
      />

      <PageHeader
        eyebrow="Governance & Disclosures"
        title="Accountability, Oversight & Statutory Disclosures"
        description="Board of Trustees governance, CSR policy framework, and annual financial disclosures."
        breadcrumbs={[{ label: "Governance & Disclosures" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-wrap gap-3">
          <Link href="/governance/csr-policy" className="rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors">
            CSR Policy Page →
          </Link>
          <Link href="/governance/trustees" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-5 py-2 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Board of Trustees Page →
          </Link>
          <Link href="/governance/disclosures" className="rounded-full border border-border-subtle bg-[#f8f5f0] px-5 py-2 text-xs font-semibold text-[#282828] hover:border-[#00b965]">
            Financial Statements &amp; Disclosures Page →
          </Link>
        </div>

        <section className="rounded border-l-4 border-[#00b965] bg-[#f8f5f0] p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">CSR Charter</p>
          <h2 className="mt-1 font-editorial text-2xl font-bold text-[#282828]">
            Corporate Social Responsibility (CSR) Policy
          </h2>
          <p className="mt-3 max-w-4xl text-sm leading-relaxed text-[#3f3f3f]">
            Our CSR Policy governs programme selection, due diligence of grassroots implementing partners, Schedule VII alignment, conflict-of-interest safeguards, and independent impact verification.
          </p>
          <Link href="/governance/csr-policy" className="mt-4 inline-block text-xs font-semibold text-[#00b965] hover:underline">
            Read Full CSR Policy Page →
          </Link>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">Oversight</p>
              <h2 className="mt-1 font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
                Board of Trustees
              </h2>
            </div>
            <Link href="/governance/trustees" className="text-sm font-semibold text-[#00b965] hover:underline">
              Open Trustees Page →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {trustees.map((trustee) => (
              <article key={trustee.name} className="rounded border border-border-subtle bg-white p-6 flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#00b965] text-white font-editorial text-base font-bold">
                  {trustee.name.charAt(0)}
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                    {trustee.role}
                  </div>
                  <h3 className="mt-1 font-editorial text-xl font-bold text-[#282828]">{trustee.name}</h3>
                  <p className="mt-1 text-xs font-medium text-[#666666]">{trustee.credentials}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#3f3f3f]">{trustee.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">Archive</p>
              <h2 className="mt-1 font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
                Financial Statements &amp; Disclosures
              </h2>
            </div>
            <Link href="/governance/disclosures" className="text-sm font-semibold text-[#00b965] hover:underline">
              Open Disclosures Page →
            </Link>
          </div>
          <GovernanceDisclosures disclosures={disclosures} />
        </section>
      </div>
    </>
  );
}
