"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { INITIATIVES, type Initiative } from "@/data/foundation";
import { ArrowRightIcon } from "./Icons";

const CATEGORIES = [
  "All",
  "Livelihoods & Leadership",
  "Economic Resilience",
  "Citizen Education",
  "Foundational Learning",
  "Preventive Health",
  "Water & Resilience",
  "Heritage & Arts",
];

export function InitiativesDirectory({ initiatives = INITIATIVES }: { initiatives?: Initiative[] }) {
  const [selected, setSelected] = useState("All");
  const categories = Array.from(new Set(["All", ...CATEGORIES.slice(1), ...initiatives.map((i) => i.category)]));

  const filtered =
    selected === "All"
      ? initiatives
      : initiatives.filter((item) => item.category === selected);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-5">
        {categories.map((cat) => {
          const active = selected === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelected(cat)}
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

      <div className="grid gap-7 md:grid-cols-2">
        {filtered.map((item) => (
          <article
            key={item.slug}
            className="flex flex-col justify-between overflow-hidden rounded border border-border-subtle bg-white"
          >
            <div>
              <Link href={`/initiatives/${item.slug}`} className="block relative aspect-[16/9] bg-[#f2f2f2]">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </Link>
              <div className="p-6 pb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                  {item.category}
                </p>
                <h2 className="mt-1.5 font-editorial text-2xl font-bold text-[#282828]">
                  <Link href={`/initiatives/${item.slug}`} className="hover:text-[#00b965]">
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#3f3f3f]">{item.summary}</p>
                <div className="mt-4 space-y-1.5 border-t border-border-subtle pt-4 text-xs text-[#444444]">
                  <div>
                    <span className="font-semibold text-[#282828]">Target Group:</span>{" "}
                    {item.beneficiariesAndOutcomes.targetGroup}
                  </div>
                  <div>
                    <span className="font-semibold text-[#282828]">Coverage:</span>{" "}
                    {item.geographicalCoverage.join(" • ")}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-border-subtle px-6 py-4">
              <Link
                href={`/initiatives/${item.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
              >
                <span>Open Initiative Page</span>
                <ArrowRightIcon />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
