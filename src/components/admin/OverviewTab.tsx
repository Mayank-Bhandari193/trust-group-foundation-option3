"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  Newspaper,
  ShieldCheck,
  Users,
} from "lucide-react";

interface OverviewData {
  user: { id: number; name: string; email: string; role: string };
  counts: {
    initiatives: number;
    events: number;
    stories: number;
    insights: number;
    media: number;
    gallery: number;
    disclosures: number;
    pages: number;
    enquiriesTotal: number;
    newEnquiries: number;
    adminUsers: number;
  };
  recentEnquiries: {
    id: number;
    referenceId: string;
    type: string;
    name: string;
    subject: string;
    status: string;
    createdAt: string;
  }[];
  recentLogs: {
    id: number;
    userEmail: string;
    action: string;
    entityType: string;
    entityId: string;
    details: string;
    createdAt: string;
  }[];
  securityStatus: {
    databaseConnected: boolean;
    blobStorageConfigured: boolean;
    authSecretConfigured: boolean;
    httpsEnforced: boolean;
  };
}

export function OverviewTab({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((res) => res.json())
      .then((json: OverviewData) => setData(json))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div className="rounded border border-[#e5e2dc] bg-white p-8 text-sm text-[#555555]">Loading dashboard metrics...</div>;
  }

  const cards = [
    { label: "Initiatives", count: data.counts.initiatives, tab: "initiatives", icon: FolderKanban },
    { label: "Events & Activities", count: data.counts.events, tab: "events", icon: Calendar },
    { label: "Beneficiary Stories", count: data.counts.stories, tab: "stories", icon: Users },
    { label: "Blogs & Publications", count: data.counts.insights, tab: "insights", icon: FileText },
    { label: "Press / Media Items", count: data.counts.media, tab: "media", icon: Newspaper },
    { label: "Gallery Photos", count: data.counts.gallery, tab: "gallery", icon: ImageIcon },
    { label: "Disclosures & PDFs", count: data.counts.disclosures, tab: "disclosures", icon: ShieldCheck },
    {
      label: `Enquiries (${data.counts.newEnquiries} New)`,
      count: data.counts.enquiriesTotal,
      tab: "enquiries",
      icon: Inbox,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="flex items-center justify-between rounded border border-[#e5e2dc] bg-white p-5 text-left hover:border-[#00b965] transition-colors"
            >
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
                  {card.label}
                </div>
                <div className="mt-1 font-editorial text-3xl font-bold text-[#282828]">
                  {card.count}
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f8f5f0] text-[#00b965]">
                <Icon className="h-5 w-5" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded border border-[#e5e2dc] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#e5e2dc] pb-3">
            <h2 className="font-editorial text-lg font-bold text-[#282828]">Recent Enquiries</h2>
            <button
              type="button"
              onClick={() => onNavigate("enquiries")}
              className="text-xs font-semibold text-[#00b965] hover:underline"
            >
              View All →
            </button>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p className="mt-4 text-sm text-[#666666]">No enquiries submitted yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.recentEnquiries.map((item) => (
                <li key={item.id} className="flex items-center justify-between border-b border-[#e5e2dc] pb-2.5 last:border-b-0 text-sm">
                  <div>
                    <div className="font-semibold text-[#282828]">{item.subject}</div>
                    <div className="text-xs text-[#666666]">
                      {item.name} • {item.referenceId}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#f8f5f0] px-2.5 py-0.5 text-xs font-semibold uppercase text-[#00b965]">
                    {item.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded border border-[#e5e2dc] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#e5e2dc] pb-3">
            <h2 className="font-editorial text-lg font-bold text-[#282828]">
              System Security &amp; Audit Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("security")}
              className="text-xs font-semibold text-[#00b965] hover:underline"
            >
              Security &amp; Backup →
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">
              Postgres Connected
            </span>
            <span
              className={`rounded px-2.5 py-1 font-semibold ${
                data.securityStatus.blobStorageConfigured
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {data.securityStatus.blobStorageConfigured ? "Vercel Blob Active" : "Local/Pending Blob"}
            </span>
            <span
              className={`rounded px-2.5 py-1 font-semibold ${
                data.securityStatus.authSecretConfigured
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {data.securityStatus.authSecretConfigured ? "AUTH_SECRET Set" : "Default Dev Secret"}
            </span>
          </div>
          <ul className="mt-4 space-y-2 text-xs text-[#555555]">
            {data.recentLogs.slice(0, 6).map((log) => (
              <li key={log.id} className="flex items-center justify-between border-b border-[#e5e2dc] pb-1.5 last:border-b-0">
                <span>
                  <strong className="text-[#282828]">{log.action}</strong> {log.entityType} ({log.entityId})
                </span>
                <span>{log.userEmail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
