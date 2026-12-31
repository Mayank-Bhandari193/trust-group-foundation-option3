import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { STORIES } from "@/data/foundation";
import { getInitiativeBySlug, getStoryBySlug } from "@/lib/cms";
import { buildBreadcrumbSchema, buildPageMetadata, buildStoryArticleSchema } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  return STORIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/impact/stories/[slug]">) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story) {
    return buildPageMetadata({
      title: "Story Not Found",
      description: "Requested field story could not be found.",
      path: "/impact",
    });
  }
  return buildPageMetadata({
    title: story.seo.metaTitle || story.headline,
    description: story.seo.metaDescription || story.outcome,
    path: `/impact/stories/${story.slug}`,
    keywords: [story.seo.focusKeyword, story.initiative, story.location],
    canonicalUrl: story.seo.canonicalUrl,
    noIndex: story.seo.noIndex,
    ogType: "article",
  });
}

export default async function StoryDetailPage({ params }: PageProps<"/impact/stories/[slug]">) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);

  if (!story) {
    notFound();
  }

  const initiative = await getInitiativeBySlug(story.initiativeSlug);

  return (
    <>
      <JsonLd data={buildStoryArticleSchema(story)} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Our Impact", path: "/impact" },
          { name: story.name, path: `/impact/stories/${story.slug}` },
        ])}
      />

      <PageHeader
        eyebrow={`Our Impact • ${story.type === "story-of-change" ? "Story of Change" : "Beneficiary Story"}`}
        title={story.headline}
        description={`${story.name} — ${story.location}`}
        breadcrumbs={[
          { label: "Our Impact", href: "/impact" },
          { label: story.name },
        ]}
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="relative aspect-[16/8] overflow-hidden rounded border border-border-subtle bg-[#f2f2f2]">
          <Image
            src={story.image}
            alt={story.seo.imageAlt || story.headline}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 80vw"
          />
        </div>

        <blockquote className="rounded border-l-4 border-[#00b965] bg-[#f8f5f0] p-6 text-lg italic text-[#282828]">
          &ldquo;{story.quote}&rdquo;
        </blockquote>

        <div className="rounded border border-border-subtle bg-white p-6 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
            Field Journey
          </h2>
          {story.fullStory.map((para) => (
            <p key={para} className="text-base leading-relaxed text-[#3f3f3f]">
              {para}
            </p>
          ))}
          <div className="mt-4 rounded bg-[#f8f5f0] p-4 text-sm text-[#282828]">
            <strong>Verified Outcome:</strong> {story.outcome}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 border-t border-border-subtle pt-6">
          {initiative && (
            <Link
              href={`/initiatives/${initiative.slug}`}
              className="rounded-full bg-[#00b965] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
            >
              Explore {initiative.shortTitle} →
            </Link>
          )}
          <Link
            href="/impact/stories-of-change"
            className="rounded-full border border-border-subtle px-6 py-2.5 text-sm font-semibold text-[#282828] hover:border-[#00b965]"
          >
            All Stories
          </Link>
        </div>
      </div>
    </>
  );
}
