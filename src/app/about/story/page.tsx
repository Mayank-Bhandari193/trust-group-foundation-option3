import Image from "next/image";
import Link from "next/link";
import { getCmsPage } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";

export async function generateMetadata() {
  const page = await getCmsPage("about-story");
  return buildPageMetadata({
    title: page?.seoJson.metaTitle || "Our Story — Origins & Institutional Purpose",
    description:
      page?.seoJson.metaDescription ||
      "Discover the origins of Trust Group Foundation and how its grassroots financial literacy and women's livelihood efforts expanded to 42 Indian districts.",
    path: "/about/story",
    keywords: [
      page?.seoJson.focusKeyword || "Trust Group Foundation story",
      "NGO history India",
      "social development origins",
    ],
  });
}

export default async function OurStoryPage() {
  const page = await getCmsPage("about-story");
  const body = (page?.bodyJson ?? {}) as {
    paragraphs?: string[];
    image?: string;
    imageAlt?: string;
  };
  const paragraphs = body.paragraphs ?? [];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
          { name: "Our Story", path: "/about/story" },
        ])}
      />

      <PageHeader
        eyebrow={page?.eyebrow || "About Us • Our Story"}
        title={page?.title || "Origins & Founding Purpose"}
        description={
          page?.description ||
          "How Trust Group Foundation began with community financial literacy camps and grew into seven integrated development programmes across India."
        }
        breadcrumbs={[
          { label: "About Us", href: "/about" },
          { label: "Our Story" },
        ]}
      />

      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7 space-y-4 text-base leading-relaxed text-[#3f3f3f]">
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="md:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded border border-border-subtle">
              <Image
                src={body.image || "/images/about-2.jpg"}
                alt={body.imageAlt || "Rural community and grassroots engagement across India"}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 border-t border-border-subtle pt-6">
          <Link
            href="/about/vision-mission"
            className="rounded-full bg-[#00b965] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
          >
            Next: Vision &amp; Mission →
          </Link>
          <Link
            href="/initiatives"
            className="rounded-full border border-border-subtle px-6 py-2.5 text-sm font-semibold text-[#282828] hover:border-[#00b965]"
          >
            Explore Our 7 Initiatives
          </Link>
        </div>
      </div>
    </>
  );
}
