import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { StoriesExplorer } from "@/components/StoriesExplorer";
import { getStories } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Stories of Change — Community Case Studies",
  description:
    "Read real community case studies and stories of change from Trust Group Foundation's women empowerment and rural school initiatives.",
  path: "/impact/stories-of-change",
  keywords: ["Stories of change Trust Group Foundation", "NGO case studies India", "SHG success stories"],
});

export default async function StoriesOfChangePage() {
  const stories = await getStories();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Our Impact", path: "/impact" },
          { name: "Stories of Change", path: "/impact/stories-of-change" },
        ])}
      />

      <PageHeader
        eyebrow="Our Impact • Case Studies"
        title="Stories of Change"
        description="Community-level transformations from Self-Help Group collectives and rural partner schools."
        breadcrumbs={[
          { label: "Our Impact", href: "/impact" },
          { label: "Stories of Change" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StoriesExplorer initialFilter="story-of-change" hideFilterBar stories={stories} />
      </div>
    </>
  );
}
