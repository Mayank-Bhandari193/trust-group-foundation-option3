import Link from "next/link";
import { notFound } from "next/navigation";
import { DISCLOSURES } from "@/data/foundation";
import { getDisclosureBySlug, getSiteConfig } from "@/lib/cms";
import { buildBreadcrumbSchema, buildDisclosureSchema, buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";
import { CheckCircleIcon } from "@/components/Icons";

export function generateStaticParams() {
  return DISCLOSURES.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: PageProps<"/governance/disclosures/[slug]">) {
  const { slug } = await params;
  const doc = await getDisclosureBySlug(slug);
  if (!doc) {
    return buildPageMetadata({
      title: "Disclosure Not Found",
      description: "Requested governance disclosure could not be found.",
      path: "/governance/disclosures",
    });
  }
  return buildPageMetadata({
    title: doc.seo.metaTitle || doc.title,
    description: doc.seo.metaDescription || doc.summary,
    path: `/governance/disclosures/${doc.slug}`,
    keywords: [doc.seo.focusKeyword, doc.category, "Trust Group Foundation"],
    canonicalUrl: doc.seo.canonicalUrl,
    noIndex: doc.seo.noIndex,
  });
}

export default async function DisclosureDetailPage({ params }: PageProps<"/governance/disclosures/[slug]">) {
  const { slug } = await params;
  const [doc, siteConfig] = await Promise.all([getDisclosureBySlug(slug), getSiteConfig()]);

  if (!doc) {
    notFound();
  }

  return (
    <>
      <JsonLd data={buildDisclosureSchema(doc)} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Governance & Disclosures", path: "/governance" },
          { name: "Disclosures", path: "/governance/disclosures" },
          { name: doc.seo.pageTitle, path: `/governance/disclosures/${doc.slug}` },
        ])}
      />

      <PageHeader
        eyebrow={`Governance • ${doc.category} • ${doc.period}`}
        title={doc.title}
        description={doc.summary}
        breadcrumbs={[
          { label: "Governance & Disclosures", href: "/governance" },
          { label: "Disclosures", href: "/governance/disclosures" },
          { label: doc.seo.pageTitle },
        ]}
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap justify-between gap-4 rounded border border-border-subtle bg-[#f8f5f0] p-5 text-xs text-[#555555]">
          <span>
            <strong className="text-[#282828]">Category:</strong> {doc.category}
          </span>
          <span>
            <strong className="text-[#282828]">Period:</strong> {doc.period}
          </span>
          <span>
            <strong className="text-[#282828]">Document Format:</strong> {doc.format}
          </span>
        </div>

        <section className="rounded border border-border-subtle bg-white p-7 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
            Document Highlights
          </h2>
          <ul className="mt-4 space-y-3">
            {doc.highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[#3f3f3f]">
                <CheckCircleIcon className="h-5 w-5 shrink-0 text-[#00b965] mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="pt-4 border-t border-border-subtle text-xs text-[#666666]">
            {siteConfig.verificationNotice}
          </p>
        </section>

        <div className="flex flex-wrap gap-4">
          {doc.pdfUrl && (
            <a
              href={doc.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#282828] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#00b965] transition-colors"
            >
              Download PDF Disclosure →
            </a>
          )}
          <Link
            href="/governance/disclosures"
            className="rounded-full bg-[#00b965] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
          >
            ← Back to All Disclosures
          </Link>
          <Link
            href="/contact/enquiries"
            className="rounded-full border border-border-subtle px-6 py-2.5 text-sm font-semibold text-[#282828] hover:border-[#00b965]"
          >
            Request Signed Copy
          </Link>
        </div>
      </div>
    </>
  );
}
