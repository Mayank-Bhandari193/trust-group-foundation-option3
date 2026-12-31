"use client";

import Link from "next/link";
import { useState } from "react";
import { DISCLOSURES, type DisclosureDocument } from "@/data/foundation";
import { FileTextIcon } from "./Icons";

const CATEGORIES = ["All", "Policy Framework", "Financial Disclosure", "Statutory Compliance", "Governance Charter"];

export function GovernanceDisclosures({
  disclosures = DISCLOSURES,
}: {
  disclosures?: DisclosureDocument[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = Array.from(new Set(["All", ...CATEGORIES.slice(1), ...disclosures.map((d) => d.category)]));

  const docs =
    selectedCategory === "All"
      ? disclosures
      : disclosures.filter((d) => d.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#00b965] text-white"
                  : "border border-border-subtle bg-[#f8f5f0] text-[#282828] hover:border-[#00b965]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {docs.map((doc) => (
          <article
            key={doc.slug}
            className="flex items-start gap-4 rounded border border-border-subtle bg-white p-6"
          >
            <FileTextIcon className="h-5 w-5 shrink-0 text-[#00b965] mt-1" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#666666]">
                <span className="font-semibold uppercase tracking-wider text-[#00b965]">{doc.category}</span>
                <span>
                  {doc.period} • {doc.format}
                </span>
              </div>
              <h3 className="mt-1.5 font-editorial text-lg font-bold text-[#282828]">
                <Link href={`/governance/disclosures/${doc.slug}`} className="hover:text-[#00b965]">
                  {doc.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm text-[#3f3f3f]">{doc.summary}</p>
              <Link
                href={`/governance/disclosures/${doc.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#f8f5f0] border border-border-subtle px-4 py-1.5 text-xs font-semibold text-[#282828] hover:bg-[#00b965] hover:text-white hover:border-[#00b965] transition-colors"
              >
                Open Document Page →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
