"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { INSIGHTS, type InsightItem } from "@/data/foundation";
import { FileTextIcon } from "./Icons";

const TABS: { id: "all" | InsightItem["kind"]; label: string; href: string }[] = [
  { id: "all", label: "All Insights", href: "/insights" },
  { id: "publication", label: "Publications", href: "/insights/publications" },
  { id: "blog", label: "Blogs", href: "/insights/blogs" },
  { id: "newsletter", label: "Newsletters", href: "/insights/newsletter" },
  { id: "policy", label: "Policy & Recommendations", href: "/insights/policy" },
];

export function InsightsExplorer({
  initialTab = "all",
  hideTabs = false,
  insights = INSIGHTS,
}: {
  initialTab?: "all" | InsightItem["kind"];
  hideTabs?: boolean;
  insights?: InsightItem[];
}) {
  const [activeTab, setActiveTab] = useState<"all" | InsightItem["kind"]>(initialTab);

  const items = activeTab === "all" ? insights : insights.filter((i) => i.kind === activeTab);
  const lead = insights[0];

  return (
    <div className="space-y-10">
      {activeTab === "all" && lead && (
        <article className="grid gap-6 rounded bg-[#282828] p-7 text-white lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#ffd857]">
              Featured Publication • {lead.date}
            </span>
            <h2 className="font-editorial text-2xl font-bold sm:text-3xl">{lead.title}</h2>
            <p className="text-sm leading-relaxed text-[#d9d9d9]">{lead.summary}</p>
            <p className="text-xs text-[#aaaaaa]">
              {lead.author} • {lead.readTimeOrFormat}
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              href={`/insights/${lead.slug}`}
              className="rounded-full bg-[#00b965] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
            >
              Read Full Report →
            </Link>
          </div>
        </article>
      )}

      {!hideTabs && (
        <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-4">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#00b965] text-white"
                    : "border border-border-subtle bg-[#f8f5f0] text-[#282828] hover:border-[#00b965]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between overflow-hidden rounded border border-border-subtle bg-white"
          >
            <div>
              <Link href={`/insights/${item.slug}`} className="block relative aspect-[16/9] bg-[#f2f2f2]">
                <Image
                  src={item.image}
                  alt={item.seo.imageAlt || item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </Link>
              <div className="p-6 pb-4 flex items-start gap-3">
                <div className="rounded bg-[#f8f5f0] p-2 text-[#00b965] shrink-0">
                  <FileTextIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                    <span>{item.kind}</span>
                    <span className="text-[#666666]">• {item.date}</span>
                  </div>
                  <h3 className="mt-1.5 font-editorial text-xl font-bold text-[#282828]">
                    <Link href={`/insights/${item.slug}`} className="hover:text-[#00b965] transition-colors">
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#3f3f3f]">{item.summary}</p>
                </div>
              </div>
            </div>
            <div className="mx-6 mb-5 flex items-center justify-between border-t border-border-subtle pt-4 text-xs">
              <span className="text-[#666666]">
                {item.author} • {item.readTimeOrFormat}
              </span>
              <Link
                href={`/insights/${item.slug}`}
                className="font-semibold text-[#00b965] hover:underline"
              >
                Read Full Page →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
