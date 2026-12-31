import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getSiteConfig } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "General Enquiries — Partnerships & Workshop Requests",
  description:
    "Submit general enquiries, school STEM partnership requests, or financial literacy workshop invitations to Trust Group Foundation.",
  path: "/contact/enquiries",
  keywords: ["Trust Group Foundation enquiries", "NGO workshop request India", "school STEM partnership"],
});

export default async function EnquiriesPage() {
  const siteConfig = await getSiteConfig();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
          { name: "General Enquiries", path: "/contact/enquiries" },
        ])}
      />

      <PageHeader
        eyebrow="Contact Us • General Enquiries"
        title="General Enquiries & Partnership Requests"
        description={`Reach our programme desk at ${siteConfig.email} or submit the online form below.`}
        breadcrumbs={[
          { label: "Contact Us", href: "/contact" },
          { label: "General Enquiries" },
        ]}
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <ContactForm defaultTab="enquiry" />
      </div>
    </>
  );
}
