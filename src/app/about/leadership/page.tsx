import Link from "next/link";
import { getTrustees } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildPageMetadata({
  title: "Leadership & Key Management — Board of Trustees",
  description:
    "Meet the independent Board of Trustees and leadership team guiding Trust Group Foundation's social development programmes and audit oversight.",
  path: "/about/leadership",
  keywords: ["Trust Group Foundation leadership", "Board of Trustees", "NGO management India"],
});

export default async function LeadershipPage() {
  const trustees = await getTrustees();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
          { name: "Leadership & Key Management", path: "/about/leadership" },
        ])}
      />

      <PageHeader
        eyebrow="About Us • Leadership"
        title="Leadership & Key Management"
        description="Experienced social-policy, development, finance, and public-health leaders overseeing programme quality and statutory compliance."
        breadcrumbs={[
          { label: "About Us", href: "/about" },
          { label: "Leadership & Key Management" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="grid gap-6 md:grid-cols-2">
          {trustees.map((leader) => (
            <article key={leader.name} className="rounded border border-border-subtle bg-white p-6 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#00b965] text-white font-editorial text-lg font-bold">
                {leader.name.charAt(0)}
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                  {leader.role}
                </div>
                <h2 className="mt-1 font-editorial text-xl font-bold text-[#282828]">
                  {leader.name}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#666666]">{leader.credentials}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#3f3f3f]">{leader.bio}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 border-t border-border-subtle pt-6">
          <Link
            href="/about/approach"
            className="rounded-full bg-[#00b965] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
          >
            Next: Our Approach →
          </Link>
          <Link
            href="/governance/trustees"
            className="rounded-full border border-border-subtle px-6 py-2.5 text-sm font-semibold text-[#282828] hover:border-[#00b965]"
          >
            View Governance &amp; Disclosures
          </Link>
        </div>
      </div>
    </>
  );
}
