"use client";

import { useState } from "react";
import { Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export interface SeoInput {
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  noIndex?: boolean;
}

export function StatusNotice({
  type,
  message,
}: {
  type: "success" | "error";
  message: string;
}) {
  if (!message) return null;
  return (
    <div
      className={`flex items-center gap-2 rounded border px-4 py-2.5 text-sm ${
        type === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-red-200 bg-red-50 text-red-900"
      }`}
    >
      {type === "success" ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00b965]" />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
      )}
      <span>{message}</span>
    </div>
  );
}

export function UploadField({
  label,
  value,
  onChange,
  folder = "media",
  accept = "image/*",
  placeholder = "/images/hero-1.jpg or https://...",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  accept?: string;
  placeholder?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErr(data.error || "Upload failed");
      } else {
        onChange(data.url);
      }
    } catch {
      setErr("Network error during upload.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#555555]">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-[200px] rounded border border-[#e5e2dc] bg-white px-3 py-2 text-sm focus:border-[#00b965] focus:outline-none"
        />
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#00b965] bg-[#f8f5f0] px-3 py-2 text-xs font-semibold text-[#282828] hover:bg-[#00b965] hover:text-white transition-colors">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          <span>{uploading ? "Uploading..." : "Upload File"}</span>
          <input type="file" accept={accept} onChange={handleFileChange} className="hidden" />
        </label>
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}

export function LinesTextarea({
  label,
  value,
  onChange,
  rows = 3,
  help,
}: {
  label: string;
  value: string[];
  onChange: (items: string[]) => void;
  rows?: number;
  help?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#555555]">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value.join("\n")}
        onChange={(e) =>
          onChange(
            e.target.value
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
          )
        }
        className="w-full rounded border border-[#e5e2dc] bg-white px-3 py-2 text-sm focus:border-[#00b965] focus:outline-none"
      />
      {help && <p className="text-[11px] text-[#666666]">{help}</p>}
    </div>
  );
}

export function SeoFieldsEditor({
  value,
  onChange,
}: {
  value: SeoInput;
  onChange: (next: SeoInput) => void;
}) {
  return (
    <div className="rounded border border-[#e5e2dc] bg-[#f8f5f0] p-4 space-y-3">
      <div className="text-xs font-bold uppercase tracking-wider text-[#00b965]">
        SEO &amp; GEO Metadata
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#282828]">Meta Title</label>
          <input
            type="text"
            value={value.metaTitle ?? ""}
            onChange={(e) => onChange({ ...value, metaTitle: e.target.value })}
            className="mt-1 w-full rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#282828]">Focus Keyword</label>
          <input
            type="text"
            value={value.focusKeyword ?? ""}
            onChange={(e) => onChange({ ...value, focusKeyword: e.target.value })}
            className="mt-1 w-full rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-[#282828]">Meta Description</label>
        <textarea
          rows={2}
          value={value.metaDescription ?? ""}
          onChange={(e) => onChange({ ...value, metaDescription: e.target.value })}
          className="mt-1 w-full rounded border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm"
        />
      </div>
      <label className="inline-flex items-center gap-2 text-xs text-[#3f3f3f]">
        <input
          type="checkbox"
          checked={Boolean(value.noIndex)}
          onChange={(e) => onChange({ ...value, noIndex: e.target.checked })}
        />
        <span>Hide from search engines (`noindex`)</span>
      </label>
    </div>
  );
}
