import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getSiteConfig } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Careers & Volunteering — Join Our Field Team",
  description:
    "Apply for field coordinator roles, community educator fellowships, and volunteering opportunities at Trust Group Foundation.",
  path: "/contact/career",
  keywords: ["Trust Group Foundation careers", "NGO jobs India", "social sector volunteering"],
});

export default async function CareerPage() {
  const siteConfig = await getSiteConfig();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
          { name: "Careers & Volunteering", path: "/contact/career" },
        ])}
      />

      <PageHeader
        eyebrow="Contact Us • Careers"
        title="Careers, Fellowships & Volunteering"
        description={`Interested in working with grassroots communities across India? Write to ${siteConfig.careersEmail} or submit your interest below.`}
        breadcrumbs={[
          { label: "Contact Us", href: "/contact" },
          { label: "Careers & Volunteering" },
        ]}
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <ContactForm defaultTab="career" />
      </div>
    </>
  );
}
