"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MEDIA_ITEMS, type MediaItem } from "@/data/foundation";

const FILTERS: { id: "all" | MediaItem["kind"]; label: string }[] = [
  { id: "all", label: "All Media" },
  { id: "news", label: "Press Releases" },
  { id: "media", label: "Media Coverage" },
  { id: "announcement", label: "Announcements" },
  { id: "still", label: "Still Photos" },
  { id: "video", label: "Videos" },
  { id: "podcast", label: "Podcasts" },
];

export function MediaGallery({
  initialFilter = "all",
  hideFilterBar = false,
  mediaItems = MEDIA_ITEMS,
}: {
  initialFilter?: "all" | MediaItem["kind"] | "gallery-only";
  hideFilterBar?: boolean;
  mediaItems?: MediaItem[];
}) {
  const [filter, setFilter] = useState<"all" | MediaItem["kind"] | "gallery-only">(initialFilter);

  const newsAndPress = mediaItems.filter((m) => {
    if (filter === "gallery-only") return false;
    return filter === "all"
      ? m.kind === "news" || m.kind === "media" || m.kind === "announcement"
      : m.kind === filter && (m.kind === "news" || m.kind === "media" || m.kind === "announcement");
  });

  const galleryItems = mediaItems.filter((m) => {
    if (filter === "gallery-only" || filter === "all") {
      return m.kind === "still" || m.kind === "video" || m.kind === "podcast";
    }
    return m.kind === filter && (m.kind === "still" || m.kind === "video" || m.kind === "podcast");
  });

  return (
    <div className="space-y-12">
      {!hideFilterBar && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-4">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#00b965] text-white"
                    : "border border-border-subtle bg-[#f8f5f0] text-[#282828] hover:border-[#00b965]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      )}

      {newsAndPress.length > 0 && (
        <section>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">Newsroom</p>
          <h2 className="mt-1 font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
            Press Releases, Coverage &amp; Announcements
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {newsAndPress.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded border border-border-subtle bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                    <span className="text-[#00b965]">{item.sourceOrFormat}</span>
                    <span className="text-[#666666]">{item.date}</span>
                  </div>
                  <h3 className="mt-3 font-editorial text-xl font-bold text-[#282828]">
                    <Link href={`/media/${item.slug}`} className="hover:text-[#00b965]">
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#3f3f3f]">{item.summary}</p>
                </div>
                <Link
                  href={`/media/${item.slug}`}
                  className="mt-5 inline-block text-xs font-semibold text-[#00b965] hover:underline"
                >
                  Open Full Story →
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {galleryItems.length > 0 && (
        <section>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">Multimedia</p>
          <h2 className="mt-1 font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
            Still Photos, Videos &amp; Podcasts
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {galleryItems.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded border border-border-subtle bg-white"
              >
                <Link href={`/media/${item.slug}`} className="block relative aspect-video bg-[#f2f2f2]">
                  <Image
                    src={item.image}
                    alt={item.seo.imageAlt || item.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </Link>
                <div className="p-5">
                  <div className="text-xs font-semibold text-[#00b965]">
                    {item.date} • {item.sourceOrFormat}
                  </div>
                  <h3 className="mt-1.5 font-editorial text-lg font-bold text-[#282828]">
                    <Link href={`/media/${item.slug}`} className="hover:text-[#00b965]">
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-[#3f3f3f]">{item.summary}</p>
                  <Link
                    href={`/media/${item.slug}`}
                    className="mt-4 inline-block text-xs font-semibold text-[#00b965] hover:underline"
                  >
                    Open {item.kind === "still" ? "Photo Essay" : item.kind === "video" ? "Video Notes" : "Podcast Notes"} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
