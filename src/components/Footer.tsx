import Link from "next/link";
import { SITE_CONFIG } from "@/data/foundation";
import { MAIN_NAVIGATION } from "@/data/navigation";
import { MapPinIcon } from "./Icons";

export function Footer({ siteConfig = SITE_CONFIG }: { siteConfig?: typeof SITE_CONFIG }) {
  return (
    <footer className="mt-auto bg-[#202020] text-[#d9d9d9]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: About Foundation */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00b965] text-white font-editorial text-sm font-bold">
                {siteConfig.shortName}
              </div>
              <span className="font-editorial text-lg font-bold text-white">{siteConfig.name}</span>
            </div>
            <p className="text-sm leading-relaxed text-[#cfcfcf]">{siteConfig.description}</p>
            <p className="text-xs leading-relaxed text-[#a8a8a8] border-t border-white/10 pt-3">
              {siteConfig.registrationNote}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white after:mt-2 after:block after:h-0.5 after:w-10 after:bg-[#00b965]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {MAIN_NAVIGATION.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-[#00b965] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Core Initiatives */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white after:mt-2 after:block after:h-0.5 after:w-10 after:bg-[#00b965]">
              Our Initiatives
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {MAIN_NAVIGATION[1].subItems.map((sub) => (
                <li key={sub.href}>
                  <Link href={sub.href} className="hover:text-[#00b965] transition-colors">
                    {sub.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white after:mt-2 after:block after:h-0.5 after:w-10 after:bg-[#00b965]">
              Contact Info
            </h3>
            <div className="flex items-start gap-2 text-sm pt-1">
              <MapPinIcon className="h-4 w-4 shrink-0 text-[#00b965] mt-1" />
              <address className="not-italic leading-relaxed">
                {siteConfig.address.street}
                <br />
                {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.postalCode}
                <br />
                {siteConfig.address.country}
              </address>
            </div>
            <div className="text-sm space-y-1">
              <p>
                Email:{" "}
                <a href={`mailto:${siteConfig.email}`} className="underline hover:text-[#00b965]">
                  {siteConfig.email}
                </a>
              </p>
              <p>
                Careers:{" "}
                <a href={`mailto:${siteConfig.careersEmail}`} className="underline hover:text-[#00b965]">
                  {siteConfig.careersEmail}
                </a>
              </p>
              <p>Phone: {siteConfig.phone}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {siteConfig.socialHandles.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-white/20 px-2.5 py-1 text-xs hover:border-[#00b965] hover:text-[#00b965] transition-colors"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-[#a8a8a8] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {siteConfig.name}. All rights reserved.</p>
          <p>Dedicated to Social Development, Education, and Community Welfare across India.</p>
        </div>
      </div>
    </footer>
  );
}
