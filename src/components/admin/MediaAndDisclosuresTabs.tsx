"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Save, X, FileText } from "lucide-react";
import { LinesTextarea, SeoFieldsEditor, StatusNotice, UploadField, type SeoInput } from "./AdminShared";

interface MediaRecord {
  id: number;
  slug: string;
  kind: "news" | "media" | "announcement" | "still" | "video" | "podcast";
  title: string;
  date: string;
  sourceOrFormat: string;
  image: string;
  mediaUrl: string | null;
  summary: string;
  bodyJson: string[];
  relatedInitiativeSlug: string;
  seoJson: SeoInput;
  isPublished: boolean;
}

interface GalleryRecord {
  id: number;
  src: string;
  alt: string;
  caption: string;
  category: string;
  href: string | null;
}

interface DisclosureRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  period: string;
  format: string;
  pdfUrl: string | null;
  summary: string;
  highlightsJson: string[];
  seoJson: SeoInput;
  isPublished: boolean;
}

export function MediaTab() {
  const [items, setItems] = useState<MediaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({ type: "success", message: "" });
  const [editing, setEditing] = useState<Partial<MediaRecord> | null>(null);

  async function load() {
    const res = await fetch("/api/admin/media");
    const data = (await res.json()) as { mediaItems?: MediaRecord[] };
    setItems(data.mediaItems || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/media")
      .then((res) => res.json())
      .then((data: { mediaItems?: MediaRecord[] }) => setItems(data.mediaItems || []))
      .finally(() => setLoading(false));
  }, []);

  function startNew() {
    setEditing({
      kind: "news",
      title: "",
      date: "December 2026",
      sourceOrFormat: "Press Release",
      image: "/images/media-1.jpg",
      mediaUrl: "",
      summary: "",
      bodyJson: [""],
      relatedInitiativeSlug: "women-empowerment",
      seoJson: {},
      isPublished: true,
    });
  }

  async function handleSave() {
    if (!editing) return;
    const isEdit = Boolean(editing.id);
    const res = await fetch("/api/admin/media", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        slug: editing.slug,
        kind: editing.kind || "news",
        title: editing.title,
        date: editing.date,
        sourceOrFormat: editing.sourceOrFormat,
        image: editing.image,
        mediaUrl: editing.mediaUrl || null,
        summary: editing.summary,
        body: editing.bodyJson || [],
        relatedInitiativeSlug: editing.relatedInitiativeSlug || "women-empowerment",
        isPublished: editing.isPublished ?? true,
        seo: editing.seoJson,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice({ type: "error", message: data.error || "Save failed." });
      return;
    }
    setNotice({ type: "success", message: isEdit ? "Media item updated." : "Media item published." });
    setEditing(null);
    await load();
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete media item "${title}"?`)) return;
    const res = await fetch(`/api/admin/media?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", message: "Media item deleted." });
      await load();
    }
  }

  if (loading) return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading media...</div>;

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#282828]">
          News, Press Releases, Video &amp; Podcast ({items.length})
        </h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Press / Media</span>
        </button>
      </div>

      {editing && (
        <div className="rounded border border-[#00b965] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#e5e2dc] pb-3">
            <h3 className="font-editorial text-lg font-bold">{editing.id ? "Edit Media Item" : "New Media Item"}</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Kind</label>
              <select
                value={editing.kind || "news"}
                onChange={(e) => setEditing({ ...editing, kind: e.target.value as MediaRecord["kind"] })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              >
                <option value="news">Press Release / News</option>
                <option value="media">Media Coverage</option>
                <option value="announcement">Official Announcement</option>
                <option value="still">Still Photo Essay</option>
                <option value="video">Video Documentary</option>
                <option value="podcast">Audio Podcast</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Date *</label>
              <input
                type="text"
                value={editing.date || ""}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Source / Format *</label>
              <input
                type="text"
                value={editing.sourceOrFormat || ""}
                onChange={(e) => setEditing({ ...editing, sourceOrFormat: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#555555]">Title *</label>
            <input
              type="text"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
            />
          </div>

          <UploadField
            label="Thumbnail / Feature Image"
            value={editing.image || ""}
            folder="media"
            onChange={(url) => setEditing({ ...editing, image: url })}
          />

          <UploadField
            label="Video / Audio File or External Media URL (Optional)"
            value={editing.mediaUrl || ""}
            folder="av"
            accept="video/mp4,audio/mpeg"
            placeholder="Upload MP4/MP3 or paste YouTube/media URL"
            onChange={(url) => setEditing({ ...editing, mediaUrl: url })}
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

          <LinesTextarea
            label="Article / Notes Paragraphs (one per line)"
            rows={4}
            value={editing.bodyJson || []}
            onChange={(bodyJson) => setEditing({ ...editing, bodyJson })}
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
              <span>Save Media Item</span>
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
        {items.map((m) => (
          <div key={m.id} className="flex flex-wrap items-center justify-between gap-4 rounded border border-[#e5e2dc] bg-white p-5">
            <div>
              <div className="text-xs font-semibold uppercase text-[#00b965]">
                {m.kind} • {m.sourceOrFormat} • {m.date}
              </div>
              <h3 className="mt-1 font-editorial text-lg font-bold text-[#282828]">{m.title}</h3>
              <p className="mt-1 text-xs text-[#555555]">{m.summary}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(m)}
                className="inline-flex items-center gap-1 rounded border border-[#e5e2dc] px-3 py-1.5 text-xs font-semibold hover:border-[#00b965]"
              >
                <Pencil className="h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(m.id, m.title)}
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

export function GalleryTab() {
  const [photos, setPhotos] = useState<GalleryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({ type: "success", message: "" });
  const [src, setSrc] = useState("");
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("Rural Outreach");

  async function load() {
    const res = await fetch("/api/admin/gallery");
    const data = (await res.json()) as { photos?: GalleryRecord[] };
    setPhotos(data.photos || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/gallery")
      .then((res) => res.json())
      .then((data: { photos?: GalleryRecord[] }) => setPhotos(data.photos || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ src, alt, caption, category, sortOrder: photos.length + 1 }),
    });
    if (res.ok) {
      setSrc("");
      setAlt("");
      setCaption("");
      setNotice({ type: "success", message: "Photo added to dynamic Field Gallery." });
      await load();
    } else {
      const d = (await res.json()) as { error?: string };
      setNotice({ type: "error", message: d.error || "Failed to add photo." });
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Remove this photo from the gallery?")) return;
    const res = await fetch(`/api/admin/gallery?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", message: "Photo removed." });
      await load();
    }
  }

  if (loading) return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading gallery...</div>;

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      <form onSubmit={handleAdd} className="rounded border border-[#e5e2dc] bg-white p-6 space-y-4">
        <h2 className="font-editorial text-xl font-bold text-[#282828]">Upload &amp; Add Gallery Image</h2>
        <UploadField label="Image File or URL" value={src} onChange={setSrc} folder="gallery" />
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Descriptive Alt Text *"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            className="rounded border border-[#e5e2dc] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Caption *"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="rounded border border-[#e5e2dc] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Category *"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded border border-[#e5e2dc] px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Photo to Gallery</span>
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {photos.map((photo) => (
          <div key={photo.id} className="overflow-hidden rounded border border-[#e5e2dc] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.src} alt={photo.alt} className="h-36 w-full object-cover bg-[#f2f2f2]" />
            <div className="p-3 space-y-1.5">
              <div className="text-[11px] font-bold uppercase text-[#00b965]">{photo.category}</div>
              <p className="text-xs text-[#282828] line-clamp-2">{photo.caption}</p>
              <button
                type="button"
                onClick={() => handleDelete(photo.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
              >
                <Trash2 className="h-3 w-3" /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DisclosuresTab() {
  const [items, setItems] = useState<DisclosureRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({ type: "success", message: "" });
  const [editing, setEditing] = useState<Partial<DisclosureRecord> | null>(null);

  async function load() {
    const res = await fetch("/api/admin/disclosures");
    const data = (await res.json()) as { disclosures?: DisclosureRecord[] };
    setItems(data.disclosures || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/disclosures")
      .then((res) => res.json())
      .then((data: { disclosures?: DisclosureRecord[] }) => setItems(data.disclosures || []))
      .finally(() => setLoading(false));
  }, []);

  function startNew() {
    setEditing({
      title: "",
      category: "Financial Disclosure",
      period: "FY 2026–27",
      format: "PDF • 1.5 MB",
      pdfUrl: "",
      summary: "",
      highlightsJson: [""],
      seoJson: {},
      isPublished: true,
    });
  }

  async function handleSave() {
    if (!editing) return;
    const isEdit = Boolean(editing.id);
    const res = await fetch("/api/admin/disclosures", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        slug: editing.slug,
        title: editing.title,
        category: editing.category,
        period: editing.period,
        format: editing.format,
        pdfUrl: editing.pdfUrl || null,
        summary: editing.summary,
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
    setNotice({ type: "success", message: isEdit ? "Disclosure updated." : "Disclosure published." });
    setEditing(null);
    await load();
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete disclosure "${title}"?`)) return;
    const res = await fetch(`/api/admin/disclosures?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", message: "Disclosure deleted." });
      await load();
    }
  }

  if (loading) return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm">Loading disclosures...</div>;

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-[#282828]">
          Annual Impact Reports &amp; Statutory PDF Documents ({items.length})
        </h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
        >
          <Plus className="h-4 w-4" />
          <span>Add PDF Document</span>
        </button>
      </div>

      {editing && (
        <div className="rounded border border-[#00b965] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#e5e2dc] pb-3">
            <h3 className="font-editorial text-lg font-bold">{editing.id ? "Edit Document" : "Upload PDF Document"}</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Document Title *</label>
              <input
                type="text"
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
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
            <div>
              <label className="block text-xs font-semibold text-[#555555]">Period &amp; Format *</label>
              <input
                type="text"
                value={editing.period || ""}
                onChange={(e) => setEditing({ ...editing, period: e.target.value })}
                className="mt-1 w-full rounded border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <UploadField
            label="PDF Document File"
            value={editing.pdfUrl || ""}
            folder="disclosures"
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

          <LinesTextarea
            label="Key Document Highlights (one per line)"
            value={editing.highlightsJson || []}
            onChange={(highlightsJson) => setEditing({ ...editing, highlightsJson })}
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
              <span>Save Document</span>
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
        {items.map((doc) => (
          <div key={doc.id} className="rounded border border-[#e5e2dc] bg-white p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#666666]">
              <span className="font-semibold uppercase text-[#00b965]">{doc.category}</span>
              <span>{doc.period}</span>
            </div>
            <h3 className="font-editorial text-lg font-bold text-[#282828]">{doc.title}</h3>
            <p className="text-xs text-[#555555]">{doc.summary}</p>
            <div className="flex items-center justify-between border-t border-[#e5e2dc] pt-3">
              {doc.pdfUrl ? (
                <a href={doc.pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#00b965] hover:underline">
                  <FileText className="h-3.5 w-3.5" /> View Uploaded PDF
                </a>
              ) : (
                <span className="text-xs text-[#888888]">No PDF attached yet</span>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(doc)}
                  className="inline-flex items-center gap-1 rounded border border-[#e5e2dc] px-3 py-1 text-xs font-semibold hover:border-[#00b965]"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(doc.id, doc.title)}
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
