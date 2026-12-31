import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { SiteShell } from "@/components/SiteShell";
import { HOME_SEO, SITE_CONFIG } from "@/data/foundation";
import { getSiteConfig } from "@/lib/cms";
import { buildOrganizationSchema } from "@/lib/seo";

const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: HOME_SEO.metaTitle,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: HOME_SEO.metaDescription,
  alternates: {
    canonical: SITE_CONFIG.url,
  },
  ...(gscVerification
    ? {
        verification: {
          google: gscVerification,
        },
      }
    : {}),
  openGraph: {
    title: HOME_SEO.metaTitle,
    description: HOME_SEO.metaDescription,
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_SEO.metaTitle,
    description: HOME_SEO.metaDescription,
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const siteConfig = await getSiteConfig();

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <JsonLd data={buildOrganizationSchema()} />
        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaMeasurementId}');
              `}
            </Script>
          </>
        )}
        <SiteShell header={<Header siteConfig={siteConfig} />} footer={<Footer siteConfig={siteConfig} />}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
