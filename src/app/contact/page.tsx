import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getSiteConfig } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { MapPinIcon } from "@/components/Icons";

export const metadata = buildPageMetadata({
  title: "Contact Us — Enquiries, Careers & Office Address",
  description:
    "Contact Trust Group Foundation for general enquiries, NGO or school partnerships, career opportunities, office location, and social media channels.",
  path: "/contact",
  keywords: ["Contact Trust Group Foundation", "NGO careers India", "BKC Mumbai foundation office"],
});

export default async function ContactPage() {
  const siteConfig = await getSiteConfig();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
        ])}
      />

      <PageHeader
        eyebrow="Contact Us"
        title="Get in Touch with Our Team"
        description="Submit a general or partnership enquiry, explore field fellowships and careers, or view our registered office location in Mumbai."
        breadcrumbs={[{ label: "Contact Us" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            href="/contact/enquiries"
            className="rounded border border-border-subtle bg-[#f8f5f0] p-5 hover:border-[#00b965] transition-colors"
          >
            <div className="font-editorial text-lg font-bold text-[#282828]">
              General Enquiries →
            </div>
            <p className="mt-1 text-xs text-[#555555]">
              Workshop requests, school partnerships, and public queries.
            </p>
          </Link>
          <Link
            href="/contact/career"
            className="rounded border border-border-subtle bg-[#f8f5f0] p-5 hover:border-[#00b965] transition-colors"
          >
            <div className="font-editorial text-lg font-bold text-[#282828]">
              Careers &amp; Volunteering →
            </div>
            <p className="mt-1 text-xs text-[#555555]">
              Field coordinators, community educators, and social impact interns.
            </p>
          </Link>
          <Link
            href="/contact/location"
            className="rounded border border-border-subtle bg-[#f8f5f0] p-5 hover:border-[#00b965] transition-colors"
          >
            <div className="font-editorial text-lg font-bold text-[#282828]">
              Office Address &amp; Map →
            </div>
              <p className="mt-1 text-xs text-[#555555]">
                Bandra Kurla Complex, Mumbai — {siteConfig.phone}
              </p>
            </Link>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ContactForm defaultTab="enquiry" />
            </div>

            <aside className="lg:col-span-5 space-y-6">
              <div className="rounded border border-border-subtle bg-white p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                  <MapPinIcon className="h-4 w-4" />
                  <span>Registered Office</span>
                </div>
                <address className="mt-3 not-italic text-sm leading-relaxed text-[#3f3f3f]">
                  <strong className="text-[#282828]">{siteConfig.name}</strong>
                  <br />
                  {siteConfig.address.street}
                  <br />
                  {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.postalCode}
                  <br />
                  {siteConfig.address.country}
                </address>
                <div className="mt-4 space-y-1.5 border-t border-border-subtle pt-4 text-sm text-[#3f3f3f]">
                  <p>
                    <span className="font-semibold text-[#282828]">General Enquiries:</span>{" "}
                    <a href={`mailto:${siteConfig.email}`} className="underline hover:text-[#00b965]">
                      {siteConfig.email}
                    </a>
                  </p>
                  <p>
                    <span className="font-semibold text-[#282828]">Careers:</span>{" "}
                    <a href={`mailto:${siteConfig.careersEmail}`} className="underline hover:text-[#00b965]">
                      {siteConfig.careersEmail}
                    </a>
                  </p>
                  <p>
                    <span className="font-semibold text-[#282828]">Phone:</span> {siteConfig.phone}
                  </p>
                </div>
              </div>

              <div className="rounded border border-border-subtle bg-white p-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                  Social Media Handles
                </div>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {siteConfig.socialHandles.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded border border-border-subtle bg-[#f8f5f0] px-4 py-2 text-sm font-medium text-[#282828] hover:border-[#00b965] hover:text-[#00b965] transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
