import Image from "next/image";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getSiteConfig } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { MapPinIcon } from "@/components/Icons";

export const metadata = buildPageMetadata({
  title: "Office Address, Location Map & Social Media Handles",
  description:
    "Find Trust Group Foundation's registered office address in Bandra Kurla Complex, Mumbai, interactive map, phone number, and official social media handles.",
  path: "/contact/location",
  keywords: ["Trust Group Foundation address Mumbai", "BKC Mumbai NGO office", "TGF social handles"],
});

export default async function LocationPage() {
  const siteConfig = await getSiteConfig();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
          { name: "Office Address & Map", path: "/contact/location" },
        ])}
      />

      <PageHeader
        eyebrow="Contact Us • Location & Socials"
        title="Office Address, Map & Social Media Handles"
        description="Registered office details, interactive map location in Bandra Kurla Complex, Mumbai, and official digital channels."
        breadcrumbs={[
          { label: "Contact Us", href: "/contact" },
          { label: "Office Address & Map" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="overflow-hidden rounded border border-border-subtle bg-white">
            <div className="relative aspect-[16/9] bg-[#f2f2f2]">
              <Image
                src="/images/about-1.jpg"
                alt="Bandra Kurla Complex skyline in Mumbai, Maharashtra"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <div className="p-6">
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
                <strong>Email:</strong>{" "}
                <a href={`mailto:${siteConfig.email}`} className="underline hover:text-[#00b965]">
                  {siteConfig.email}
                </a>
              </p>
              <p>
                <strong>Careers:</strong>{" "}
                <a href={`mailto:${siteConfig.careersEmail}`} className="underline hover:text-[#00b965]">
                  {siteConfig.careersEmail}
                </a>
              </p>
              <p>
                <strong>Phone:</strong> {siteConfig.phone}
              </p>
            </div>
            </div>
          </div>

          <div className="rounded border border-border-subtle bg-white p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
              Official Social Media Handles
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
        </div>

        <div className="lg:col-span-7 rounded border border-border-subtle bg-white p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
              Location Map — Bandra Kurla Complex, Mumbai
            </span>
            <a
              href="https://www.openstreetmap.org/?mlat=19.0653&mlon=72.8682#map=15/19.0653/72.8682"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#00b965] hover:underline"
            >
              Open Full Map →
            </a>
          </div>
          <div className="overflow-hidden rounded border border-border-subtle">
            <iframe
              title="Trust Group Foundation Office Map — Bandra Kurla Complex, Mumbai"
              src="https://www.openstreetmap.org/export/embed.html?bbox=72.8550%2C19.0580%2C72.8800%2C19.0730&layer=mapnik&marker=19.0653%2C72.8682"
              className="h-96 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </>
  );
}
