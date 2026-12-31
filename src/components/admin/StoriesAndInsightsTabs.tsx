"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { LinesTextarea, SeoFieldsEditor, StatusNotice, UploadField, type SeoInput } from "./AdminShared";

interface StoryRecord {
  id: number;
  slug: string;
  type: "story-of-change" | "beneficiary";
  name: string;
  location: string;
  initiative: string;
  initiativeSlug: string;
  headline: string;
  quote: string;
  outcome: string;
  image: string;
  fullStoryJson: string[];
  seoJson: SeoInput;
  isPublished: boolean;
}

interface InsightRecord {
  id: number;
  slug: string;
  kind: "publication" | "blog" | "newsletter" | "policy";
  title: string;
  date: string;
  author: string;
  readTimeOrFormat: string;
  image: string;
  pdfUrl: string | null;
  summary: string;
  keyTakeawaysJson: string[];
  bodyJson: string[];
  relatedInitiativeSlugsJson: string[];
  seoJson: SeoInput;
  isPublished: boolean;
}

export function StoriesTab() {
  const [items, setItems] = useState<StoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({ type: "success", message: "" });
  const [editing, setEditing] = useState<Partial<StoryRecord> | null>(null);

  async function load() {
    const res = await fetch("/api/admin/stories");
    const data = (await res.json()) as { stories?: StoryRecord[] };
    setItems(data.stories || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/stories")
      .then((res) => res.json())
      .then((data: { stories?: StoryRecord[] }) => setItems(data.stories || []))
      .finally(() => setLoading(false));
  }, []);

  function startNew() {
    setEditing({
      type: "story-of-change",
      name: "",
      location: "",
      initiative: "Women Empowerment",
      initiativeSlug: "women-empowerment",
      headline: "",
      quote: "",
      outcome: "",
      image: "/images/story-1.jpg",
      fullStoryJson: [""],
      seoJson: {},
      isPublished: true,
    });
  }

  async function handleSave() {
    if (!editing) return;
    const isEdit = Boolean(editing.id);
    const res = await fetch("/api/admin/stories", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        slug: editing.slug,
        type: editing.type || "story-of-change",
        name: editing.name,
        location: editing.location,
        initiative: editing.initiative,
        initiativeSlug: editing.initiativeSlug,
        headline: editing.headline,
        quote: editing.quote,
        outcome: editing.outcome,
        image: editing.image,
        fullStory: editing.fullStoryJson || [],
        isPublished: editing.isPublished ?? true,
        seo: editing.seoJson,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice({ type: "error", message: data.error || "Save failed." });
      return;
    }
    setNotice({ type: "success", message: isEdit ? "Story updated." : "Story created." });
    setEditing(null);
    await load();
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete story "${title}"?`)) return;
    const res = await fetch(`/api/admin/stories?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", message: "Story deleted." });
      await load();
    }
  }

  if (loading) return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading stories...</div>;

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#282828]">Beneficiary &amp; Impact Stories ({items.length})</h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Story</span>
        </button>
      </div>

      {editing && (
        <div className="rounded border border-[#00b965] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#e5e2dc] pb-3">
            <h3 className="font-editorial text-lg font-bold">{editing.id ? "Edit Story" : "New Story"}</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Story Type</label>
              <select
                value={editing.type || "story-of-change"}
                onChange={(e) => setEditing({ ...editing, type: e.target.value as "story-of-change" | "beneficiary" })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              >
                <option value="story-of-change">Story of Change</option>
                <option value="beneficiary">Beneficiary Story</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Beneficiary / Group Name *</label>
              <input
                type="text"
                value={editing.name || ""}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Location *</label>
              <input
                type="text"
                value={editing.location || ""}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Headline *</label>
              <input
                type="text"
                value={editing.headline || ""}
                onChange={(e) => setEditing({ ...editing, headline: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Initiative Slug *</label>
              <input
                type="text"
                value={editing.initiativeSlug || ""}
                onChange={(e) => setEditing({ ...editing, initiativeSlug: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <UploadField
            label="Story Image"
            value={editing.image || ""}
            folder="stories"
            onChange={(url) => setEditing({ ...editing, image: url })}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Quote *</label>
              <textarea
                rows={2}
                value={editing.quote || ""}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Outcome Summary *</label>
              <textarea
                rows={2}
                value={editing.outcome || ""}
                onChange={(e) => setEditing({ ...editing, outcome: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <LinesTextarea
            label="Full Story Paragraphs (one per line)"
            rows={4}
            value={editing.fullStoryJson || []}
            onChange={(fullStoryJson) => setEditing({ ...editing, fullStoryJson })}
          />

          <SeoFieldsEditor
            value={editing.seoJson || {}}
            onChange={(seoJson) => setEditing({ ...editing, seoJson })}
          />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-6 py-2 text-sm font-semibold text-white hover:bg-[#282828]"
            >
              <Save className="h-4 w-4" />
              <span>Save Story</span>
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#e5e2dc] px-5 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((st) => (
          <div key={st.id} className="flex flex-col justify-between rounded border border-[#e5e2dc] bg-white p-5">
            <div>
              <div className="text-xs font-semibold uppercase text-[#00b965]">
                {st.type} • {st.location}
              </div>
              <h3 className="mt-1 font-editorial text-lg font-bold text-[#282828]">{st.headline}</h3>
              <p className="mt-1 text-xs italic text-[#555555]">&ldquo;{st.quote}&rdquo;</p>
              <p className="mt-2 text-xs font-semibold text-[#282828]">{st.name}</p>
            </div>
            <div className="mt-4 flex justify-end gap-2 border-t border-[#e5e2dc] pt-3">
              <button
                type="button"
                onClick={() => setEditing(st)}
                className="inline-flex items-center gap-1 rounded border border-[#e5e2dc] px-3 py-1 text-xs font-semibold hover:border-[#00b965]"
              >
                <Pencil className="h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(st.id, st.headline)}
                className="inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InsightsTab() {
  const [items, setItems] = useState<InsightRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({ type: "success", message: "" });
  const [editing, setEditing] = useState<Partial<InsightRecord> | null>(null);

  async function load() {
    const res = await fetch("/api/admin/insights");
    const data = (await res.json()) as { insights?: InsightRecord[] };
    setItems(data.insights || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/insights")
      .then((res) => res.json())
      .then((data: { insights?: InsightRecord[] }) => setItems(data.insights || []))
      .finally(() => setLoading(false));
  }, []);

  function startNew() {
    setEditing({
      kind: "blog",
      title: "",
      date: "December 2026",
      author: "Trust Group Foundation Research Desk",
      readTimeOrFormat: "5 min read",
      image: "/images/insight-1.jpg",
      pdfUrl: "",
      summary: "",
      keyTakeawaysJson: ["Key finding"],
      bodyJson: [""],
      relatedInitiativeSlugsJson: ["financial-inclusion"],
      seoJson: {},
      isPublished: true,
    });
  }

  async function handleSave() {
    if (!editing) return;
    const isEdit = Boolean(editing.id);
    const res = await fetch("/api/admin/insights", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        slug: editing.slug,
        kind: editing.kind || "blog",
        title: editing.title,
        date: editing.date,
        author: editing.author,
        readTimeOrFormat: editing.readTimeOrFormat,
        image: editing.image,
        pdfUrl: editing.pdfUrl || null,
        summary: editing.summary,
        keyTakeaways: editing.keyTakeawaysJson || [],
        body: editing.bodyJson || [],
        relatedInitiativeSlugs: editing.relatedInitiativeSlugsJson || [],
        isPublished: editing.isPublished ?? true,
        seo: editing.seoJson,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice({ type: "error", message: data.error || "Save failed." });
      return;
    }
    setNotice({ type: "success", message: isEdit ? "Insight updated." : "Insight published." });
    setEditing(null);
    await load();
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete insight "${title}"?`)) return;
    const res = await fetch(`/api/admin/insights?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", message: "Insight deleted." });
      await load();
    }
  }

  if (loading) return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading blogs &amp; publications...</div>;

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#282828]">
          Blogs, Newsletters &amp; Publications ({items.length})
        </h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
        >
          <Plus className="h-4 w-4" />
          <span>Publish New</span>
        </button>
      </div>

      {editing && (
        <div className="rounded border border-[#00b965] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#e5e2dc] pb-3">
            <h3 className="font-editorial text-lg font-bold">{editing.id ? "Edit Publication / Blog" : "New Publication / Blog"}</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Category</label>
              <select
                value={editing.kind || "blog"}
                onChange={(e) => setEditing({ ...editing, kind: e.target.value as InsightRecord["kind"] })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              >
                <option value="blog">Blog</option>
                <option value="publication">Publication / Annual Report</option>
                <option value="newsletter">Newsletter</option>
                <option value="policy">Policy &amp; Recommendation</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Display Date *</label>
              <input
                type="text"
                value={editing.date || ""}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Format / Read Time *</label>
              <input
                type="text"
                value={editing.readTimeOrFormat || ""}
                onChange={(e) => setEditing({ ...editing, readTimeOrFormat: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Title *</label>
              <input
                type="text"
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Author *</label>
              <input
                type="text"
                value={editing.author || ""}
                onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <UploadField
            label="Cover Image"
            value={editing.image || ""}
            folder="insights"
            onChange={(url) => setEditing({ ...editing, image: url })}
          />

          <UploadField
            label="Attach PDF Report / Newsletter (Optional)"
            value={editing.pdfUrl || ""}
            folder="reports"
            accept="application/pdf"
            placeholder="Upload PDF or paste URL"
            onChange={(url) => setEditing({ ...editing, pdfUrl: url })}
          />

          <div>
            <label className="block text-xs font-semibold text-[#555555]">Summary *</label>
            <textarea
              rows={2}
              value={editing.summary || ""}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <LinesTextarea
              label="Article / Report Body Paragraphs (one per line)"
              rows={4}
              value={editing.bodyJson || []}
              onChange={(bodyJson) => setEditing({ ...editing, bodyJson })}
            />
            <LinesTextarea
              label="Key Takeaways (one per line)"
              rows={4}
              value={editing.keyTakeawaysJson || []}
              onChange={(keyTakeawaysJson) => setEditing({ ...editing, keyTakeawaysJson })}
            />
          </div>

          <SeoFieldsEditor
            value={editing.seoJson || {}}
            onChange={(seoJson) => setEditing({ ...editing, seoJson })}
          />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-6 py-2 text-sm font-semibold text-white hover:bg-[#282828]"
            >
              <Save className="h-4 w-4" />
              <span>Save Insight</span>
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#e5e2dc] px-5 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {items.map((ins) => (
          <div key={ins.id} className="flex flex-wrap items-center justify-between gap-4 rounded border border-[#e5e2dc] bg-white p-5">
            <div>
              <div className="text-xs font-semibold uppercase text-[#00b965]">
                {ins.kind} • {ins.date} • {ins.readTimeOrFormat}
              </div>
              <h3 className="mt-1 font-editorial text-lg font-bold text-[#282828]">{ins.title}</h3>
              <p className="mt-1 text-xs text-[#555555]">{ins.summary}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(ins)}
                className="inline-flex items-center gap-1 rounded border border-[#e5e2dc] px-3 py-1.5 text-xs font-semibold hover:border-[#00b965]"
              >
                <Pencil className="h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(ins.id, ins.title)}
                className="inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
