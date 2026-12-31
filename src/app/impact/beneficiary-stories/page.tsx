import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { StoriesExplorer } from "@/components/StoriesExplorer";
import { getStories } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Beneficiary Stories — Voices from the Field",
  description:
    "Read personal beneficiary journeys from farmers, artisans, and households supported by Trust Group Foundation across India.",
  path: "/impact/beneficiary-stories",
  keywords: ["Beneficiary stories Trust Group Foundation", "rural India NGO testimonials"],
});

export default async function BeneficiaryStoriesPage() {
  const stories = await getStories();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Our Impact", path: "/impact" },
          { name: "Beneficiary Stories", path: "/impact/beneficiary-stories" },
        ])}
      />

      <PageHeader
        eyebrow="Our Impact • Beneficiary Voices"
        title="Beneficiary Stories"
        description="First-person accounts from programme participants across financial literacy and heritage preservation initiatives."
        breadcrumbs={[
          { label: "Our Impact", href: "/impact" },
          { label: "Beneficiary Stories" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StoriesExplorer initialFilter="beneficiary" hideFilterBar stories={stories} />
      </div>
    </>
  );
}
