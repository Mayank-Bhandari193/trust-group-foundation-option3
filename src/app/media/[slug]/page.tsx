import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MEDIA_ITEMS } from "@/data/foundation";
import { getInitiativeBySlug, getMediaBySlug } from "@/lib/cms";
import { buildBreadcrumbSchema, buildMediaArticleSchema, buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  return MEDIA_ITEMS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps<"/media/[slug]">) {
  const { slug } = await params;
  const item = await getMediaBySlug(slug);
  if (!item) {
    return buildPageMetadata({
      title: "Media Item Not Found",
      description: "Requested press or media item could not be found.",
      path: "/media",
    });
  }
  return buildPageMetadata({
    title: item.seo.metaTitle || item.title,
    description: item.seo.metaDescription || item.summary,
    path: `/media/${item.slug}`,
    keywords: [item.seo.focusKeyword, item.sourceOrFormat, "Trust Group Foundation"],
    canonicalUrl: item.seo.canonicalUrl,
    noIndex: item.seo.noIndex,
    ogType: "article",
  });
}

export default async function MediaDetailPage({ params }: PageProps<"/media/[slug]">) {
  const { slug } = await params;
  const item = await getMediaBySlug(slug);

  if (!item) {
    notFound();
  }

  const initiative = await getInitiativeBySlug(item.relatedInitiativeSlug);

  return (
    <>
      <JsonLd data={buildMediaArticleSchema(item)} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Press / Media", path: "/media" },
          { name: item.seo.pageTitle, path: `/media/${item.slug}` },
        ])}
      />

      <PageHeader
        eyebrow={`Press / Media • ${item.sourceOrFormat} • ${item.date}`}
        title={item.title}
        description={item.summary}
        breadcrumbs={[
          { label: "Press / Media", href: "/media" },
          { label: item.seo.pageTitle },
        ]}
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="relative aspect-[16/9] overflow-hidden rounded border border-border-subtle bg-[#f2f2f2]">
          <Image
            src={item.image}
            alt={item.seo.imageAlt || item.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 80vw"
          />
        </div>

        <article className="rounded border border-border-subtle bg-white p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap justify-between gap-2 text-xs text-[#666666] border-b border-border-subtle pb-3">
            <span>
              <strong className="text-[#282828]">Source / Format:</strong> {item.sourceOrFormat}
            </span>
            <span>
              <strong className="text-[#282828]">Published:</strong>{" "}
              <time dateTime={item.seo.publishedDate}>{item.date}</time>
            </span>
          </div>
          {item.body.map((para) => (
            <p key={para} className="text-base leading-relaxed text-[#3f3f3f]">
              {para}
            </p>
          ))}
          {item.mediaUrl && (
            <div className="pt-2">
              <a
                href={item.mediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
              >
                Open External Media / Video / Audio →
              </a>
            </div>
          )}
        </article>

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
            href="/media"
            className="rounded-full border border-border-subtle px-6 py-2.5 text-sm font-semibold text-[#282828] hover:border-[#00b965]"
          >
            Back to Press / Media
          </Link>
        </div>
      </div>
    </>
  );
}
