"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Calendar,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { OverviewTab } from "./OverviewTab";
import { PagesAndHomepageTab } from "./PagesAndHomepageTab";
import { EventsTab, InitiativesTab } from "./InitiativesAndEventsTabs";
import { InsightsTab, StoriesTab } from "./StoriesAndInsightsTabs";
import { DisclosuresTab, GalleryTab, MediaTab } from "./MediaAndDisclosuresTabs";
import { EnquiriesTab, SeoManagerTab } from "./EnquiriesAndSeoTabs";
import { SecurityAndBackupTab } from "./SecurityAndBackupTab";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "super_admin" | "editor";
}

const NAV_ITEMS = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "homepage", label: "Homepage & Impact", icon: Home },
  { id: "pages", label: "Website Pages & Trustees", icon: Globe },
  { id: "initiatives", label: "Initiatives", icon: FolderKanban },
  { id: "events", label: "Events & Activities", icon: Calendar },
  { id: "stories", label: "Beneficiary Stories", icon: Users },
  { id: "insights", label: "Blogs & Publications", icon: FileText },
  { id: "media", label: "Press, Video & Podcast", icon: Newspaper },
  { id: "gallery", label: "Photo Gallery", icon: ImageIcon },
  { id: "disclosures", label: "Reports & PDF Docs", icon: ShieldCheck },
  { id: "enquiries", label: "Contact Enquiries", icon: Inbox },
  { id: "seo", label: "SEO & Meta Manager", icon: Search },
  { id: "security", label: "Roles, Security & Backup", icon: ShieldCheck },
];

export function AdminDashboardClient() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/admin/auth/me")
      .then((res) => res.json())
      .then((data: { authenticated?: boolean; user?: AdminUser | null }) => {
        if (!data.authenticated || !data.user) {
          router.replace("/admin/login");
          return;
        }
        setUser(data.user);
      })
      .catch(() => router.replace("/admin/login"))
      .finally(() => setChecking(false));
  }, [router]);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  if (checking || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f5f0] text-sm text-[#555555]">
        Verifying admin session...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f8f5f0]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#202020] text-[#d9d9d9] flex flex-col transition-transform lg:static lg:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00b965] text-white font-editorial text-xs font-bold">
              TGF
            </div>
            <div>
              <div className="font-editorial text-sm font-bold text-white">Foundation CMS</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#ffd857]">
                Option 3 Admin
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden text-white/70 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded px-3 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#00b965] text-white font-semibold"
                    : "text-[#cccccc] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2 text-xs">
          <div className="font-semibold text-white">{user.name}</div>
          <div className="text-[#a8a8a8] truncate">{user.email}</div>
          <span className="inline-block rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#ffd857]">
            {user.role.replace("_", " ")}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded border border-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#00b965] hover:text-[#00b965] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e5e2dc] bg-white px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden rounded border border-[#e5e2dc] p-1.5 text-[#282828]"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-editorial text-lg font-bold text-[#282828]">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Dashboard"}
            </h1>
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e2dc] bg-[#f8f5f0] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:border-[#00b965]"
          >
            <span>View Live Website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === "overview" && <OverviewTab onNavigate={setActiveTab} />}
          {activeTab === "homepage" && <PagesAndHomepageTab mode="homepage" />}
          {activeTab === "pages" && <PagesAndHomepageTab mode="pages" />}
          {activeTab === "initiatives" && <InitiativesTab />}
          {activeTab === "events" && <EventsTab />}
          {activeTab === "stories" && <StoriesTab />}
          {activeTab === "insights" && <InsightsTab />}
          {activeTab === "media" && <MediaTab />}
          {activeTab === "gallery" && <GalleryTab />}
          {activeTab === "disclosures" && <DisclosuresTab />}
          {activeTab === "enquiries" && <EnquiriesTab />}
          {activeTab === "seo" && <SeoManagerTab />}
          {activeTab === "security" && <SecurityAndBackupTab currentUserRole={user.role} />}
        </main>
      </div>
    </div>
  );
}
