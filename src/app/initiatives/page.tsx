import { InitiativesDirectory } from "@/components/InitiativesDirectory";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { getInitiatives } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Our Initiatives — Seven Social Development Programmes",
  description:
    "Explore Trust Group Foundation's seven initiatives across women empowerment, financial literacy, investment awareness, education, healthcare, rural development, and cultural preservation.",
  path: "/initiatives",
  keywords: ["Trust Group Foundation initiatives", "CSR programmes India", "NGO initiatives"],
});

export default async function InitiativesIndexPage() {
  const initiatives = await getInitiatives();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Our Initiatives", path: "/initiatives" },
        ])}
      />

      <PageHeader
        eyebrow="Our Initiatives"
        title="Seven Focus Areas of Community Work"
        description="Filter by theme or open any initiative below to read its dedicated page covering objectives, regional coverage, outcomes, FAQs, and related reports."
        breadcrumbs={[{ label: "Our Initiatives" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <InitiativesDirectory initiatives={initiatives} />
      </div>
    </>
  );
}
