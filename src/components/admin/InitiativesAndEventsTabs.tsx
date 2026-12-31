"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { LinesTextarea, SeoFieldsEditor, StatusNotice, UploadField, type SeoInput } from "./AdminShared";

interface InitiativeRecord {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  image: string;
  imageAlt: string;
  summary: string;
  socialIssue: string;
  objectivesJson: string[];
  programmeMethodology: string;
  programmeDetailsJson: string[];
  geographicalCoverageJson: string[];
  beneficiariesJson: { targetGroup: string; reach: string; outcomes: string[] };
  mediaCaption: string;
  seoJson: SeoInput;
  sortOrder: number;
  isPublished: boolean;
}

interface EventRecord {
  id: number;
  slug: string;
  title: string;
  date: string;
  isoDate: string;
  location: string;
  status: "upcoming" | "past";
  category: string;
  image: string;
  relatedInitiativeSlug: string;
  summary: string;
  registrationNote: string;
  detailsJson: string[];
  highlightsJson: string[];
  seoJson: SeoInput;
  isPublished: boolean;
}

export function InitiativesTab() {
  const [items, setItems] = useState<InitiativeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({ type: "success", message: "" });
  const [editing, setEditing] = useState<Partial<InitiativeRecord> & {
    targetGroup?: string;
    reach?: string;
    outcomes?: string[];
  } | null>(null);

  async function load() {
    const res = await fetch("/api/admin/initiatives");
    const data = (await res.json()) as { initiatives?: InitiativeRecord[] };
    setItems(data.initiatives || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/initiatives")
      .then((res) => res.json())
      .then((data: { initiatives?: InitiativeRecord[] }) => setItems(data.initiatives || []))
      .finally(() => setLoading(false));
  }, []);

  function startNew() {
    setEditing({
      title: "",
      shortTitle: "",
      slug: "",
      category: "Livelihoods & Leadership",
      image: "/images/init-women-1.jpg",
      imageAlt: "",
      summary: "",
      socialIssue: "",
      objectivesJson: ["Strengthen grassroots community participation"],
      programmeMethodology: "",
      programmeDetailsJson: ["Field workshops and mentoring support"],
      geographicalCoverageJson: ["Maharashtra"],
      targetGroup: "",
      reach: "",
      outcomes: ["Measurable community outcome"],
      mediaCaption: "",
      sortOrder: items.length + 1,
      isPublished: true,
      seoJson: {},
    });
  }

  function startEdit(row: InitiativeRecord) {
    setEditing({
      ...row,
      targetGroup: row.beneficiariesJson.targetGroup,
      reach: row.beneficiariesJson.reach,
      outcomes: row.beneficiariesJson.outcomes,
    });
  }

  async function handleSave() {
    if (!editing) return;
    setNotice({ type: "success", message: "" });
    const isEdit = Boolean(editing.id);
    const res = await fetch("/api/admin/initiatives", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        slug: editing.slug,
        title: editing.title,
        shortTitle: editing.shortTitle || editing.title,
        category: editing.category,
        image: editing.image,
        imageAlt: editing.imageAlt || editing.title,
        summary: editing.summary,
        socialIssue: editing.socialIssue,
        objectives: editing.objectivesJson || [],
        programmeMethodology: editing.programmeMethodology,
        programmeDetails: editing.programmeDetailsJson || [],
        geographicalCoverage: editing.geographicalCoverageJson || [],
        targetGroup: editing.targetGroup || "Underserved communities",
        reach: editing.reach || "Across India",
        outcomes: editing.outcomes || [],
        mediaCaption: editing.mediaCaption || "",
        sortOrder: editing.sortOrder || 0,
        isPublished: editing.isPublished ?? true,
        seo: editing.seoJson,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice({ type: "error", message: data.error || "Save failed." });
      return;
    }
    setNotice({ type: "success", message: isEdit ? "Initiative updated." : "Initiative created." });
    setEditing(null);
    await load();
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete initiative "${title}"?`)) return;
    const res = await fetch(`/api/admin/initiatives?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", message: "Initiative deleted." });
      await load();
    }
  }

  if (loading) return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading initiatives...</div>;

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#282828]">Initiatives ({items.length})</h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Initiative</span>
        </button>
      </div>

      {editing && (
        <div className="rounded border border-[#00b965] bg-white p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#e5e2dc] pb-3">
            <h3 className="font-editorial text-lg font-bold">{editing.id ? "Edit Initiative" : "New Initiative"}</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-[#666666] hover:text-[#282828]">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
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
              <label className="block text-xs font-semibold text-[#555555]">URL Slug</label>
              <input
                type="text"
                value={editing.slug || ""}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="auto-generated if blank"
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Category *</label>
              <input
                type="text"
                value={editing.category || ""}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <UploadField
            label="Cover Image"
            value={editing.image || ""}
            folder="initiatives"
            onChange={(url) => setEditing({ ...editing, image: url })}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Summary *</label>
              <textarea
                rows={3}
                value={editing.summary || ""}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Social Issue Addressed *</label>
              <textarea
                rows={3}
                value={editing.socialIssue || ""}
                onChange={(e) => setEditing({ ...editing, socialIssue: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#555555]">Programme Methodology *</label>
            <textarea
              rows={2}
              value={editing.programmeMethodology || ""}
              onChange={(e) => setEditing({ ...editing, programmeMethodology: e.target.value })}
              className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Target Group *</label>
              <input
                type="text"
                value={editing.targetGroup || ""}
                onChange={(e) => setEditing({ ...editing, targetGroup: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Cumulative Reach *</label>
              <input
                type="text"
                value={editing.reach || ""}
                onChange={(e) => setEditing({ ...editing, reach: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <LinesTextarea
              label="Objectives (one per line)"
              value={editing.objectivesJson || []}
              onChange={(objectivesJson) => setEditing({ ...editing, objectivesJson })}
            />
            <LinesTextarea
              label="Geographical Coverage (one per line)"
              value={editing.geographicalCoverageJson || []}
              onChange={(geographicalCoverageJson) => setEditing({ ...editing, geographicalCoverageJson })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <LinesTextarea
              label="Programme Details (one per line)"
              value={editing.programmeDetailsJson || []}
              onChange={(programmeDetailsJson) => setEditing({ ...editing, programmeDetailsJson })}
            />
            <LinesTextarea
              label="Measured Outcomes (one per line)"
              value={editing.outcomes || []}
              onChange={(outcomes) => setEditing({ ...editing, outcomes })}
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
              <span>Save Initiative</span>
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
        {items.map((item) => (
          <div key={item.id} className="flex flex-col justify-between rounded border border-[#e5e2dc] bg-white p-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                {item.category}
              </div>
              <h3 className="mt-1 font-editorial text-lg font-bold text-[#282828]">{item.title}</h3>
              <p className="mt-1.5 text-xs text-[#555555]">{item.summary}</p>
              <p className="mt-2 text-xs text-[#282828]">
                <strong>Reach:</strong> {item.beneficiariesJson.reach}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#e5e2dc] pt-3">
              <span className="text-[11px] text-[#666666]">/initiatives/{item.slug}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="inline-flex items-center gap-1 rounded border border-[#e5e2dc] px-3 py-1 text-xs font-semibold hover:border-[#00b965]"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.title)}
                  className="inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventsTab() {
  const [items, setItems] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({ type: "success", message: "" });
  const [editing, setEditing] = useState<Partial<EventRecord> | null>(null);

  async function load() {
    const res = await fetch("/api/admin/events");
    const data = (await res.json()) as { events?: EventRecord[] };
    setItems(data.events || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/events")
      .then((res) => res.json())
      .then((data: { events?: EventRecord[] }) => setItems(data.events || []))
      .finally(() => setLoading(false));
  }, []);

  function startNew() {
    setEditing({
      title: "",
      slug: "",
      date: "15 April 2027",
      isoDate: "2027-04-15",
      location: "Mumbai, Maharashtra",
      status: "upcoming",
      category: "Community Workshop",
      image: "/images/event-1.jpg",
      relatedInitiativeSlug: "women-empowerment",
      summary: "",
      registrationNote: "Open via General Enquiries page.",
      detailsJson: ["Full day community workshop."],
      highlightsJson: ["Expert panels and community participation"],
      seoJson: {},
      isPublished: true,
    });
  }

  async function handleSave() {
    if (!editing) return;
    const isEdit = Boolean(editing.id);
    const res = await fetch("/api/admin/events", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        slug: editing.slug,
        title: editing.title,
        date: editing.date,
        isoDate: editing.isoDate,
        location: editing.location,
        status: editing.status || "upcoming",
        category: editing.category,
        image: editing.image,
        relatedInitiativeSlug: editing.relatedInitiativeSlug,
        summary: editing.summary,
        registrationNote: editing.registrationNote || "",
        details: editing.detailsJson || [],
        highlights: editing.highlightsJson || [],
        isPublished: editing.isPublished ?? true,
        seo: editing.seoJson,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice({ type: "error", message: data.error || "Save failed." });
      return;
    }
    setNotice({ type: "success", message: isEdit ? "Event updated." : "Event created." });
    setEditing(null);
    await load();
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete event "${title}"?`)) return;
    const res = await fetch(`/api/admin/events?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", message: "Event deleted." });
      await load();
    }
  }

  if (loading) return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading events...</div>;

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#282828]">Events &amp; Activities ({items.length})</h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Event</span>
        </button>
      </div>

      {editing && (
        <div className="rounded border border-[#00b965] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#e5e2dc] pb-3">
            <h3 className="font-editorial text-lg font-bold">{editing.id ? "Edit Event" : "New Event"}</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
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
              <label className="block text-xs font-semibold text-[#555555]">Display Date *</label>
              <input
                type="text"
                value={editing.date || ""}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">ISO Date (YYYY-MM-DD) *</label>
              <input
                type="text"
                value={editing.isoDate || ""}
                onChange={(e) => setEditing({ ...editing, isoDate: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Location *</label>
              <input
                type="text"
                value={editing.location || ""}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Status *</label>
              <select
                value={editing.status || "upcoming"}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as "upcoming" | "past" })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              >
                <option value="upcoming">Upcoming</option>
                <option value="past">Past Highlight</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Category *</label>
              <input
                type="text"
                value={editing.category || ""}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <UploadField
            label="Event Banner Image"
            value={editing.image || ""}
            folder="events"
            onChange={(url) => setEditing({ ...editing, image: url })}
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
              label="Event Overview Paragraphs (one per line)"
              value={editing.detailsJson || []}
              onChange={(detailsJson) => setEditing({ ...editing, detailsJson })}
            />
            <LinesTextarea
              label="Key Highlights (one per line)"
              value={editing.highlightsJson || []}
              onChange={(highlightsJson) => setEditing({ ...editing, highlightsJson })}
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
              <span>Save Event</span>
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
        {items.map((evt) => (
          <div key={evt.id} className="flex flex-wrap items-center justify-between gap-4 rounded border border-[#e5e2dc] bg-white p-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="uppercase text-[#00b965]">{evt.status}</span>
                <span>•</span>
                <span>{evt.date}</span>
                <span>•</span>
                <span>{evt.location}</span>
              </div>
              <h3 className="mt-1 font-editorial text-lg font-bold text-[#282828]">{evt.title}</h3>
              <p className="mt-1 text-xs text-[#555555]">{evt.summary}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(evt)}
                className="inline-flex items-center gap-1 rounded border border-[#e5e2dc] px-3 py-1.5 text-xs font-semibold hover:border-[#00b965]"
              >
                <Pencil className="h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(evt.id, evt.title)}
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
