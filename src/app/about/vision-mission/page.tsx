import Link from "next/link";
import { getCmsPage } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";

export async function generateMetadata() {
  const page = await getCmsPage("about-vision-mission");
  return buildPageMetadata({
    title: page?.seoJson.metaTitle || "Vision & Mission — Trust Group Foundation",
    description:
      page?.seoJson.metaDescription ||
      "Read Trust Group Foundation's vision for equitable, self-reliant communities and its mission of grassroots partnerships and open accountability.",
    path: "/about/vision-mission",
    keywords: [
      page?.seoJson.focusKeyword || "Trust Group Foundation vision",
      "Trust Group Foundation mission",
      "NGO purpose India",
    ],
  });
}

export default async function VisionMissionPage() {
  const page = await getCmsPage("about-vision-mission");
  const body = (page?.bodyJson ?? {}) as {
    visionTitle?: string;
    visionText?: string;
    missionTitle?: string;
    missionText?: string;
  };

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
          { name: "Vision & Mission", path: "/about/vision-mission" },
        ])}
      />

      <PageHeader
        eyebrow={page?.eyebrow || "About Us • Vision & Mission"}
        title={page?.title || "Our Vision & Mission"}
        description={
          page?.description ||
          "Guiding principles behind our work across education, women's livelihoods, financial literacy, healthcare awareness, and rural resilience."
        }
        breadcrumbs={[
          { label: "About Us", href: "/about" },
          { label: "Vision & Mission" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded bg-[#282828] p-8 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#ffd857]">Our Vision</p>
            <h2 className="mt-2 font-editorial text-2xl font-bold">
              {body.visionTitle || "Dignified, Informed & Resilient Communities"}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#d9d9d9]">
              {body.visionText}
            </p>
          </section>

          <section className="rounded border border-border-subtle bg-[#f8f5f0] p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">Our Mission</p>
            <h2 className="mt-2 font-editorial text-2xl font-bold text-[#282828]">
              {body.missionTitle || "Grassroots Partnerships & Measurable Outcomes"}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#3f3f3f]">
              {body.missionText}
            </p>
          </section>
        </div>

        <div className="flex flex-wrap gap-4 border-t border-border-subtle pt-6">
          <Link
            href="/about/leadership"
            className="rounded-full bg-[#00b965] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
          >
            Next: Leadership &amp; Key Management →
          </Link>
          <Link
            href="/about/approach"
            className="rounded-full border border-border-subtle px-6 py-2.5 text-sm font-semibold text-[#282828] hover:border-[#00b965]"
          >
            Read Our Approach
          </Link>
        </div>
      </div>
    </>
  );
}
