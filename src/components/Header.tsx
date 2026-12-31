"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MAIN_NAVIGATION } from "@/data/navigation";
import { SITE_CONFIG } from "@/data/foundation";
import { ChevronDownIcon, CloseIcon, MenuIcon } from "./Icons";

export function Header({ siteConfig = SITE_CONFIG }: { siteConfig?: typeof SITE_CONFIG }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-white">
      {/* Top Utility Bar (SKT Foundation style) */}
      <div className="bg-[#202020] text-[#d9d9d9] text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <a href={`mailto:${siteConfig.email}`} className="hover:text-[#00b965] transition-colors">
              {siteConfig.email}
            </a>
            <span className="hidden sm:inline text-white/25">|</span>
            <span className="hidden sm:inline">{siteConfig.phone}</span>
          </div>
          <div className="hidden sm:flex items-center gap-4">
            <Link href="/governance/disclosures" className="hover:text-[#00b965] transition-colors">
              CSR Disclosures
            </Link>
            <span className="text-white/25">|</span>
            <Link href="/impact/reports" className="hover:text-[#00b965] transition-colors">
              Impact Reports
            </Link>
            <span className="text-white/25">|</span>
            <Link href="/contact/enquiries" className="text-[#ffd857] font-semibold hover:text-white transition-colors">
              Partner With Us
            </Link>
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 shrink-0" onClick={() => setMobileOpen(false)}>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00b965] text-white font-editorial text-sm font-bold">
            {siteConfig.shortName}
          </div>
          <div>
            <span className="block font-editorial text-lg font-bold leading-tight text-[#282828]">
              {siteConfig.name}
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-[#00b965]">
              Social Development &amp; CSR
            </span>
          </div>
        </Link>

        {/* Desktop 8-Section Navigation */}
        <nav aria-label="Main Website Navigation" className="hidden lg:flex items-center gap-0.5">
          {MAIN_NAVIGATION.map((item) => {
            const isActive =
              pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            const isOpen = openDropdown === item.label;

            return (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setOpenDropdown(item.label)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <Link
                  href={item.href}
                  className={`inline-flex items-center gap-1 border-b-2 px-2 py-2.5 text-[12px] xl:text-[13px] whitespace-nowrap transition-colors ${
                    isActive
                      ? "border-[#00b965] font-semibold text-[#00b965]"
                      : "border-transparent font-medium text-[#282828] hover:text-[#00b965]"
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronDownIcon className="h-3 w-3 opacity-60" />
                </Link>

                {isOpen && (
                  <div className="absolute left-0 top-full w-64 pt-1 z-50">
                    <div className="rounded border border-border-subtle border-t-2 border-t-[#00b965] bg-white py-1.5 shadow-md">
                      {item.subItems.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setOpenDropdown(null)}
                          className={`block px-4 py-2 text-sm transition-colors ${
                            pathname === sub.href
                              ? "bg-[#f8f5f0] font-semibold text-[#00b965]"
                              : "text-[#282828] hover:bg-[#f8f5f0] hover:text-[#00b965]"
                          }`}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center rounded border border-border-subtle p-2 text-[#282828] hover:border-[#00b965] hover:text-[#00b965]"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-border-subtle bg-white max-h-[80vh] overflow-y-auto px-4 py-4 sm:px-6"
        >
          <div className="space-y-3">
            {MAIN_NAVIGATION.map((item) => (
              <div key={item.label} className="border-b border-border-subtle pb-3 last:border-b-0">
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block font-semibold text-[#282828] hover:text-[#00b965]"
                >
                  {item.label}
                </Link>
                <div className="mt-1.5 grid gap-1 pl-3 border-l-2 border-[#00b965]/40">
                  {item.subItems.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm text-[#555555] hover:text-[#00b965] py-0.5"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
