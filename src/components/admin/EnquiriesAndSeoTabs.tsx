"use client";

import { useEffect, useState } from "react";
import { Save, Trash2 } from "lucide-react";
import { StatusNotice } from "./AdminShared";

interface EnquiryRow {
  id: number;
  referenceId: string;
  type: "enquiry" | "career";
  name: string;
  email: string;
  organisation: string;
  subject: string;
  message: string;
  status: "new" | "in_review" | "resolved";
  adminNotes: string;
  createdAt: string;
}

interface HomeSeoState {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  secondaryTagline: string;
  focusKeyword: string;
}

export function EnquiriesTab() {
  const [items, setItems] = useState<EnquiryRow[]>([]);
  const [filter, setFilter] = useState<"all" | "new" | "in_review" | "resolved">("all");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({ type: "success", message: "" });

  async function load() {
    const res = await fetch("/api/admin/enquiries");
    const data = (await res.json()) as { enquiries?: EnquiryRow[] };
    setItems(data.enquiries || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/enquiries")
      .then((res) => res.json())
      .then((data: { enquiries?: EnquiryRow[] }) => setItems(data.enquiries || []))
      .finally(() => setLoading(false));
  }, []);

  async function updateEnquiry(row: EnquiryRow) {
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: row.id,
        status: row.status,
        adminNotes: row.adminNotes,
      }),
    });
    if (res.ok) {
      setNotice({ type: "success", message: `Updated ${row.referenceId}.` });
      await load();
    } else {
      setNotice({ type: "error", message: "Failed to update enquiry." });
    }
  }

  async function removeEnquiry(id: number, ref: string) {
    if (!confirm(`Delete enquiry ${ref}?`)) return;
    const res = await fetch(`/api/admin/enquiries?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", message: `Deleted ${ref}.` });
      await load();
    }
  }

  if (loading) return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading enquiries...</div>;

  const filtered = filter === "all" ? items : items.filter((e) => e.status === filter);

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-editorial text-2xl font-bold text-[#282828]">
          Contact &amp; Career Enquiries ({items.length})
        </h2>
        <div className="flex gap-2">
          {(["all", "new", "in_review", "resolved"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold uppercase transition-colors ${
                filter === status
                  ? "bg-[#00b965] text-white"
                  : "border border-[#e5e2dc] bg-white text-[#282828]"
              }`}
            >
              {status.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm text-[#666666]">
          No enquiries in this status. Submissions from `/contact`, `/contact/enquiries`, and `/contact/career` appear here automatically.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((row) => (
            <div key={row.id} className="rounded border border-[#e5e2dc] bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e2dc] pb-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-[#282828] px-2 py-0.5 font-semibold text-white uppercase">
                    {row.type}
                  </span>
                  <span className="font-mono font-semibold text-[#00b965]">{row.referenceId}</span>
                  <span className="text-[#666666]">{new Date(row.createdAt).toLocaleString()}</span>
                </div>
                <select
                  value={row.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as EnquiryRow["status"];
                    setItems((prev) =>
                      prev.map((x) => (x.id === row.id ? { ...x, status: nextStatus } : x))
                    );
                  }}
                  className="rounded border border-[#e5e2dc] bg-[#f8f5f0] px-3 py-1 text-xs font-semibold"
                >
                  <option value="new">New</option>
                  <option value="in_review">In Review</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <h3 className="font-editorial text-lg font-bold text-[#282828]">{row.subject}</h3>
                  <p className="text-xs text-[#555555]">
                    <strong>From:</strong> {row.name} ({row.email})
                    {row.organisation ? ` • ${row.organisation}` : ""}
                  </p>
                  <p className="mt-2 text-sm text-[#3f3f3f] whitespace-pre-line">{row.message}</p>
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#555555]">Internal Admin Notes</label>
                  <textarea
                    rows={3}
                    value={row.adminNotes}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItems((prev) =>
                        prev.map((x) => (x.id === row.id ? { ...x, adminNotes: val } : x))
                      );
                    }}
                    placeholder="Add follow-up or assignment notes..."
                    className="w-full rounded border border-[#e5e2dc] px-3 py-2 text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => updateEnquiry(row)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#00b965] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#282828]"
                    >
                      <Save className="h-3.5 w-3.5" /> Save Status
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEnquiry(row.id, row.referenceId)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SeoManagerTab() {
  const [homeSeo, setHomeSeo] = useState<HomeSeoState | null>(null);
  const [pages, setPages] = useState<
    { slug: string; title: string; seoJson: { metaTitle?: string; metaDescription?: string; focusKeyword?: string } }[]
  >([]);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({ type: "success", message: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/settings").then((r) => r.json()),
      fetch("/api/admin/pages").then((r) => r.json()),
    ])
      .then(([settingsRes, pagesRes]) => {
        setHomeSeo((settingsRes.settings?.home_seo as HomeSeoState) || null);
        setPages(pagesRes.pages || []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function saveHomeSeo() {
    if (!homeSeo) return;
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "home_seo", valueJson: homeSeo }),
    });
    if (res.ok) {
      setNotice({ type: "success", message: "Homepage SEO title and meta description updated." });
    } else {
      setNotice({ type: "error", message: "Failed to save homepage SEO." });
    }
  }

  if (loading) return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading SEO configuration...</div>;

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      {homeSeo && (
        <section className="rounded border border-[#e5e2dc] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e2dc] pb-3">
            <div>
              <h2 className="font-editorial text-xl font-bold text-[#282828]">
                Homepage SEO Title &amp; Meta Description
              </h2>
              <p className="text-xs text-[#666666]">
                Controls search engine snippet and Open Graph metadata for `/` (Home).
              </p>
            </div>
            <button
              type="button"
              onClick={saveHomeSeo}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
            >
              <Save className="h-3.5 w-3.5" /> Save Homepage SEO
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Meta Title</label>
              <input
                type="text"
                value={homeSeo.metaTitle}
                onChange={(e) => setHomeSeo({ ...homeSeo, metaTitle: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Focus Keyword</label>
              <input
                type="text"
                value={homeSeo.focusKeyword}
                onChange={(e) => setHomeSeo({ ...homeSeo, focusKeyword: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#555555]">Meta Description</label>
            <textarea
              rows={2}
              value={homeSeo.metaDescription}
              onChange={(e) => setHomeSeo({ ...homeSeo, metaDescription: e.target.value })}
              className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
            />
          </div>
        </section>
      )}

      <section className="rounded border border-[#e5e2dc] bg-white p-6 space-y-4">
        <h2 className="font-editorial text-xl font-bold text-[#282828]">
          Page-Level SEO Summary
        </h2>
        <p className="text-xs text-[#666666]">
          Every Initiative, Event, Story, Insight, Press item, Disclosure, and CMS Page also includes its own SEO &amp; GEO editor inside its respective tab.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e5e2dc] text-[#666666]">
                <th className="py-2 pr-4">Page</th>
                <th className="py-2 pr-4">Meta Title</th>
                <th className="py-2">Focus Keyword</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p.slug} className="border-b border-[#e5e2dc] last:border-b-0">
                  <td className="py-2.5 pr-4 font-semibold text-[#282828]">{p.title}</td>
                  <td className="py-2.5 pr-4 text-[#3f3f3f]">{p.seoJson.metaTitle}</td>
                  <td className="py-2.5 text-[#00b965] font-medium">{p.seoJson.focusKeyword}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
