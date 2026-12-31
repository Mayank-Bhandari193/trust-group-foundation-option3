"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { STORIES, type StoryItem } from "@/data/foundation";

export function StoriesExplorer({
  initialFilter = "all",
  hideFilterBar = false,
  stories = STORIES,
}: {
  initialFilter?: "all" | StoryItem["type"];
  hideFilterBar?: boolean;
  stories?: StoryItem[];
}) {
  const [filter, setFilter] = useState<"all" | StoryItem["type"]>(initialFilter);

  const filtered = filter === "all" ? stories : stories.filter((s) => s.type === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
            Community Voices
          </p>
          <h2 className="mt-1 font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
            Stories of Change &amp; Beneficiary Journeys
          </h2>
        </div>

        {!hideFilterBar && (
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all" as const, label: "All Stories" },
              { id: "story-of-change" as const, label: "Stories of Change" },
              { id: "beneficiary" as const, label: "Beneficiary Stories" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  filter === btn.id
                    ? "bg-[#00b965] text-white"
                    : "border border-border-subtle bg-[#f8f5f0] text-[#282828] hover:border-[#00b965]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((story) => (
          <article
            key={story.id}
            className="flex flex-col justify-between overflow-hidden rounded border border-border-subtle bg-white"
          >
            <div>
              <Link href={`/impact/stories/${story.slug}`} className="block relative aspect-[16/9] bg-[#f2f2f2]">
                <Image
                  src={story.image}
                  alt={story.seo.imageAlt || story.headline}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </Link>
              <div className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/initiatives/${story.initiativeSlug}`}
                    className="text-xs font-semibold uppercase tracking-wider text-[#00b965] hover:underline"
                  >
                    {story.initiative}
                  </Link>
                  <span className="text-xs text-[#666666]">
                    {story.type === "story-of-change" ? "Case Study" : "Beneficiary Story"}
                  </span>
                </div>
                <h3 className="mt-2.5 font-editorial text-xl font-bold text-[#282828]">
                  <Link href={`/impact/stories/${story.slug}`} className="hover:text-[#00b965]">
                    {story.headline}
                  </Link>
                </h3>
                <p className="mt-3 text-sm italic leading-relaxed text-[#3f3f3f]">
                  &ldquo;{story.quote}&rdquo;
                </p>
              </div>
            </div>
            <div className="mx-6 mb-6 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4 text-xs text-[#555555]">
              <div>
                <div className="font-semibold text-[#282828]">
                  {story.name} • {story.location}
                </div>
                <div className="mt-0.5">{story.outcome}</div>
              </div>
              <Link
                href={`/impact/stories/${story.slug}`}
                className="font-semibold text-[#00b965] hover:underline shrink-0"
              >
                Read Story →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
