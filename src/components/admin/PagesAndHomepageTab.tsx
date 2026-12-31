"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { StatusNotice, UploadField, LinesTextarea, SeoFieldsEditor, type SeoInput } from "./AdminShared";

interface CmsPageRow {
  slug: string;
  section: string;
  title: string;
  eyebrow: string;
  description: string;
  bodyJson: Record<string, unknown>;
  seoJson: SeoInput;
  isPublished: boolean;
}

interface HeroSlideRow {
  eyebrow: string;
  headline: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}

interface ImpactMetricRow {
  label: string;
  value: string;
  context: string;
}

interface TrusteeRow {
  name: string;
  role: string;
  credentials: string;
  bio: string;
}

export function PagesAndHomepageTab({ mode }: { mode: "homepage" | "pages" }) {
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({
    type: "success",
    message: "",
  });
  const [pages, setPages] = useState<CmsPageRow[]>([]);
  const [selectedPageSlug, setSelectedPageSlug] = useState("about-story");

  const [heroSlides, setHeroSlides] = useState<HeroSlideRow[]>([]);
  const [impactMetrics, setImpactMetrics] = useState<ImpactMetricRow[]>([]);
  const [trustees, setTrustees] = useState<TrusteeRow[]>([]);
  const [siteConfig, setSiteConfig] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/pages").then((r) => r.json()),
      fetch("/api/admin/settings").then((r) => r.json()),
    ])
      .then(([pagesRes, settingsRes]) => {
        const pageList = (pagesRes.pages || []) as CmsPageRow[];
        setPages(pageList);
        if (pageList[0]) setSelectedPageSlug(pageList[0].slug);

        const s = (settingsRes.settings || {}) as Record<string, unknown>;
        setHeroSlides((s.hero_slides as HeroSlideRow[]) || []);
        setImpactMetrics((s.impact_metrics as ImpactMetricRow[]) || []);
        setTrustees((s.trustees as TrusteeRow[]) || []);
        setSiteConfig((s.site_config as Record<string, unknown>) || null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function saveSetting(key: string, valueJson: unknown, label: string) {
    setNotice({ type: "success", message: "" });
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, valueJson }),
    });
    if (res.ok) {
      setNotice({ type: "success", message: `${label} saved and published to live site.` });
    } else {
      const d = (await res.json()) as { error?: string };
      setNotice({ type: "error", message: d.error || "Failed to save." });
    }
  }

  async function savePage(page: CmsPageRow) {
    setNotice({ type: "success", message: "" });
    const res = await fetch("/api/admin/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(page),
    });
    if (res.ok) {
      setNotice({ type: "success", message: `Page "${page.title}" updated successfully.` });
    } else {
      const d = (await res.json()) as { error?: string };
      setNotice({ type: "error", message: d.error || "Failed to save page." });
    }
  }

  if (loading) {
    return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading configuration...</div>;
  }

  if (mode === "homepage") {
    return (
      <div className="space-y-8">
        <StatusNotice type={notice.type} message={notice.message} />

        {/* Hero Slides Manager */}
        <section className="rounded border border-[#e5e2dc] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e2dc] pb-4">
            <div>
              <h2 className="font-editorial text-xl font-bold text-[#282828]">
                Dynamic Homepage Hero Slider ({heroSlides.length} Slides)
              </h2>
              <p className="text-xs text-[#666666]">
                Update headlines, descriptions, CTA links, and slide images shown at the top of the homepage.
              </p>
            </div>
            <button
              type="button"
              onClick={() => saveSetting("hero_slides", heroSlides, "Homepage Hero Slides")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Hero Slides</span>
            </button>
          </div>

          <div className="space-y-4">
            {heroSlides.map((slide, idx) => (
              <div key={idx} className="rounded border border-[#e5e2dc] bg-[#f8f5f0] p-4 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#00b965]">
                  Slide #{idx + 1}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={slide.eyebrow}
                    onChange={(e) => {
                      const next = [...heroSlides];
                      next[idx] = { ...slide, eyebrow: e.target.value };
                      setHeroSlides(next);
                    }}
                    placeholder="Eyebrow"
                    className="rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={slide.headline}
                    onChange={(e) => {
                      const next = [...heroSlides];
                      next[idx] = { ...slide, headline: e.target.value };
                      setHeroSlides(next);
                    }}
                    placeholder="Headline"
                    className="rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={slide.tagline}
                  onChange={(e) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, tagline: e.target.value };
                    setHeroSlides(next);
                  }}
                  placeholder="Tagline"
                  className="w-full rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm"
                />
                <textarea
                  rows={2}
                  value={slide.description}
                  onChange={(e) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, description: e.target.value };
                    setHeroSlides(next);
                  }}
                  className="w-full rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm"
                />
                <UploadField
                  label="Slide Background Image"
                  value={slide.image}
                  folder="hero"
                  onChange={(url) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, image: url };
                    setHeroSlides(next);
                  }}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Impact Metrics Editor */}
        <section className="rounded border border-[#e5e2dc] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e2dc] pb-4">
            <div>
              <h2 className="font-editorial text-xl font-bold text-[#282828]">
                Impact Figures (Homepage &amp; Impact Dashboard)
              </h2>
              <p className="text-xs text-[#666666]">Edit headline statistics shown across the site.</p>
            </div>
            <button
              type="button"
              onClick={() => saveSetting("impact_metrics", impactMetrics, "Impact Metrics")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Impact Figures</span>
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {impactMetrics.map((m, idx) => (
              <div key={idx} className="rounded border border-[#e5e2dc] bg-[#f8f5f0] p-4 space-y-2">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={m.label}
                    onChange={(e) => {
                      const next = [...impactMetrics];
                      next[idx] = { ...m, label: e.target.value };
                      setImpactMetrics(next);
                    }}
                    className="rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm font-semibold"
                  />
                  <input
                    type="text"
                    value={m.value}
                    onChange={(e) => {
                      const next = [...impactMetrics];
                      next[idx] = { ...m, value: e.target.value };
                      setImpactMetrics(next);
                    }}
                    className="rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm font-bold text-[#00b965]"
                  />
                </div>
                <input
                  type="text"
                  value={m.context}
                  onChange={(e) => {
                    const next = [...impactMetrics];
                    next[idx] = { ...m, context: e.target.value };
                    setImpactMetrics(next);
                  }}
                  className="w-full rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Site Contact Config */}
        {siteConfig && (
          <section className="rounded border border-[#e5e2dc] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e2dc] pb-4">
              <h2 className="font-editorial text-xl font-bold text-[#282828]">
                Institution Identity &amp; Contact Settings
              </h2>
              <button
                type="button"
                onClick={() => saveSetting("site_config", siteConfig, "Site Contact & Identity")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Site Settings</span>
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#555555]">General Email</label>
                <input
                  type="email"
                  value={String(siteConfig.email || "")}
                  onChange={(e) => setSiteConfig({ ...siteConfig, email: e.target.value })}
                  className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555]">Careers Email</label>
                <input
                  type="email"
                  value={String(siteConfig.careersEmail || "")}
                  onChange={(e) => setSiteConfig({ ...siteConfig, careersEmail: e.target.value })}
                  className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555]">Phone</label>
                <input
                  type="text"
                  value={String(siteConfig.phone || "")}
                  onChange={(e) => setSiteConfig({ ...siteConfig, phone: e.target.value })}
                  className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Registration Footer Note</label>
              <input
                type="text"
                value={String(siteConfig.registrationNote || "")}
                onChange={(e) => setSiteConfig({ ...siteConfig, registrationNote: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </section>
        )}
      </div>
    );
  }

  // mode === "pages"
  const activePage = pages.find((p) => p.slug === selectedPageSlug) ?? pages[0];
  const updateActivePage = (patch: Partial<CmsPageRow>) => {
    if (!activePage) return;
    setPages((prev) => prev.map((p) => (p.slug === activePage.slug ? { ...p, ...patch } : p)));
  };

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      <div className="rounded border border-[#e5e2dc] bg-white p-6 space-y-5">
        <div className="flex flex-wrap gap-2 border-b border-[#e5e2dc] pb-4">
          {pages.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setSelectedPageSlug(p.slug)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                p.slug === activePage?.slug
                  ? "bg-[#00b965] text-white"
                  : "border border-[#e5e2dc] bg-[#f8f5f0] text-[#282828]"
              }`}
            >
              {p.section}: {p.title}
            </button>
          ))}
        </div>

        {activePage && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#555555]">Page Eyebrow</label>
                <input
                  type="text"
                  value={activePage.eyebrow}
                  onChange={(e) => updateActivePage({ eyebrow: e.target.value })}
                  className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555]">Page Title</label>
                <input
                  type="text"
                  value={activePage.title}
                  onChange={(e) => updateActivePage({ title: e.target.value })}
                  className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#555555]">Header Summary</label>
              <textarea
                rows={2}
                value={activePage.description}
                onChange={(e) => updateActivePage({ description: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>

            {Array.isArray(activePage.bodyJson.paragraphs) && (
              <LinesTextarea
                label="Page Paragraphs (one per line)"
                rows={5}
                value={activePage.bodyJson.paragraphs as string[]}
                onChange={(paragraphs) =>
                  updateActivePage({ bodyJson: { ...activePage.bodyJson, paragraphs } })
                }
              />
            )}

            {Array.isArray(activePage.bodyJson.clauses) && (
              <LinesTextarea
                label="Policy Clauses (one per line)"
                rows={5}
                value={activePage.bodyJson.clauses as string[]}
                onChange={(clauses) =>
                  updateActivePage({ bodyJson: { ...activePage.bodyJson, clauses } })
                }
              />
            )}

            {"visionText" in activePage.bodyJson && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#555555]">Vision Statement</label>
                  <textarea
                    rows={4}
                    value={String(activePage.bodyJson.visionText || "")}
                    onChange={(e) =>
                      updateActivePage({
                        bodyJson: { ...activePage.bodyJson, visionText: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#555555]">Mission Statement</label>
                  <textarea
                    rows={4}
                    value={String(activePage.bodyJson.missionText || "")}
                    onChange={(e) =>
                      updateActivePage({
                        bodyJson: { ...activePage.bodyJson, missionText: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            <SeoFieldsEditor
              value={activePage.seoJson}
              onChange={(seoJson) => updateActivePage({ seoJson })}
            />

            <button
              type="button"
              onClick={() => savePage(activePage)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#282828]"
            >
              <Save className="h-4 w-4" />
              <span>Save Page Content</span>
            </button>
          </div>
        )}
      </div>

      {/* Board of Trustees Editor */}
      <div className="rounded border border-[#e5e2dc] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#e5e2dc] pb-3">
          <h2 className="font-editorial text-xl font-bold text-[#282828]">
            Board of Trustees Profiles
          </h2>
          <button
            type="button"
            onClick={() => saveSetting("trustees", trustees, "Board of Trustees")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Trustees</span>
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {trustees.map((t, idx) => (
            <div key={idx} className="rounded border border-[#e5e2dc] bg-[#f8f5f0] p-4 space-y-2">
              <input
                type="text"
                value={t.name}
                onChange={(e) => {
                  const next = [...trustees];
                  next[idx] = { ...t, name: e.target.value };
                  setTrustees(next);
                }}
                className="w-full rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm font-semibold"
              />
              <input
                type="text"
                value={t.role}
                onChange={(e) => {
                  const next = [...trustees];
                  next[idx] = { ...t, role: e.target.value };
                  setTrustees(next);
                }}
                className="w-full rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-xs"
              />
              <textarea
                rows={2}
                value={t.bio}
                onChange={(e) => {
                  const next = [...trustees];
                  next[idx] = { ...t, bio: e.target.value };
                  setTrustees(next);
                }}
                className="w-full rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
