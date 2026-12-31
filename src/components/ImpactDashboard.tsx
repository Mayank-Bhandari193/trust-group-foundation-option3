"use client";

import { useState } from "react";
import { IMPACT_METRICS, type ImpactMetric } from "@/data/foundation";

export interface ProgrammeBreakdown {
  id: string;
  label: string;
  beneficiaries: number;
  target: number;
  states: string;
  highlight: string;
}

export interface StateReachRow {
  state: string;
  districts: number;
  share: number;
}

const PILLAR_BREAKDOWN: ProgrammeBreakdown[] = [
  {
    id: "all",
    label: "All Programmes",
    beneficiaries: 240000,
    target: 250000,
    states: "9 States • 42 Districts",
    highlight: "62% of total direct and indirect beneficiaries are women and adolescent girls.",
  },
  {
    id: "financial-literacy",
    label: "Financial & Investor Literacy",
    beneficiaries: 117000,
    target: 125000,
    states: "8 States • 1,050+ Camps",
    highlight: "78% of participants adopted formal savings or fraud-safety practices within six months.",
  },
  {
    id: "education-health",
    label: "Education & Preventive Health",
    beneficiaries: 83000,
    target: 90000,
    states: "6 States • 185 Schools & 210 Camps",
    highlight: "71% of remedial learners achieved grade-level numeracy; 14,500+ linked to public healthcare.",
  },
  {
    id: "livelihoods-rural",
    label: "Women SHGs & Rural Resilience",
    beneficiaries: 40000,
    target: 45000,
    states: "5 States • 420 SHGs & 68 Villages",
    highlight: "11,200+ micro-enterprises supported and 180M+ litres of rainwater storage capacity restored.",
  },
];

const STATE_REACH = [
  { state: "Maharashtra", districts: 12, share: 88 },
  { state: "Rajasthan", districts: 7, share: 66 },
  { state: "Odisha", districts: 6, share: 54 },
  { state: "Madhya Pradesh", districts: 5, share: 46 },
  { state: "Uttar Pradesh & Bihar", districts: 7, share: 58 },
  { state: "Gujarat, Jharkhand & Assam", districts: 5, share: 42 },
];

export function ImpactDashboard({
  metrics = IMPACT_METRICS,
  pillars = PILLAR_BREAKDOWN,
  stateReach = STATE_REACH,
}: {
  metrics?: ImpactMetric[];
  pillars?: ProgrammeBreakdown[];
  stateReach?: StateReachRow[];
}) {
  const [selectedId, setSelectedId] = useState(pillars[0]?.id ?? "all");
  const active = pillars.find((p) => p.id === selectedId) ?? pillars[0] ?? PILLAR_BREAKDOWN[0];
  const progressPct = Math.round((active.beneficiaries / Math.max(active.target, 1)) * 100);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded border border-border-subtle bg-white p-6">
            <div className="font-editorial text-3xl font-bold text-[#00b965]">
              {metric.value}
            </div>
            <div className="mt-1 text-sm font-semibold text-[#282828]">{metric.label}</div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#555555]">{metric.context}</p>
          </div>
        ))}
      </div>

      <div className="rounded border border-border-subtle bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-border-subtle pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
              Programme Reach
            </span>
            <h3 className="mt-1 font-editorial text-2xl font-bold text-[#282828]">
              District Footprint &amp; Progress
            </h3>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Impact programme filter">
            {pillars.map((pillar) => {
              const isSelected = pillar.id === selectedId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(pillar.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-[#00b965] text-white"
                      : "border border-border-subtle bg-[#f8f5f0] text-[#282828] hover:border-[#00b965]"
                  }`}
                >
                  {pillar.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded bg-[#282828] p-6 text-white flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#ffd857]">
                {active.states}
              </div>
              <div className="mt-2 font-editorial text-4xl font-bold">
                {active.beneficiaries.toLocaleString("en-IN")}+
              </div>
              <div className="mt-1 text-xs text-[#cccccc]">
                Beneficiaries reached against annual target of {active.target.toLocaleString("en-IN")}
              </div>

              <div className="mt-5">
                <div className="flex justify-between text-xs text-white/90 mb-1.5">
                  <span>Annual Progress</span>
                  <span>{progressPct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-[#00b965] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-5 border-t border-white/15 pt-4 text-sm leading-relaxed text-[#e0e0e0]">
              {active.highlight}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#555555]">
              <span>State-wise Presence</span>
              <span>42 Districts Total</span>
            </div>
            <div className="space-y-3">
              {stateReach.map((row) => (
                <div key={row.state} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#282828]">{row.state}</span>
                    <span className="text-xs font-semibold text-[#555555]">
                      {row.districts} Districts
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f2f2f2]">
                    <div
                      className="h-full rounded-full bg-[#00b965] transition-all duration-300"
                      style={{ width: `${row.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
