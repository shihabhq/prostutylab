import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { bn } from "@/i18n/bn";
import { SITE_URL } from "@/lib/site";
import { getSettings } from "@/lib/data";
import { organizationLd, websiteLd } from "@/lib/seo";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFab } from "@/components/layout/whatsapp-fab";
import { Chrome } from "@/components/layout/chrome";
import { ToastProvider } from "@/components/ui/toast";
import { JsonLd } from "@/components/json-ld";

const anek = Anek_Bangla({ subsets: ["bengali", "latin"], weight: ["600", "700"], display: "swap", variable: "--font-anek" });
const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-hind" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${bn.brandLatin} — ${bn.seo.home}`, template: `%s | ${bn.brandLatin}` },
  description: bn.seo.homeDesc,
  applicationName: bn.brandLatin,
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/brand/icon.png", type: "image/png" }], apple: "/brand/apple-icon.png" },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  openGraph: { siteName: bn.brandLatin, locale: "bn_BD", type: "website" },
};

export const viewport: Viewport = { themeColor: "#079455", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const sameAs = Object.values(settings.social ?? {}).filter(Boolean) as string[];
  return (
    <html lang="bn" dir="ltr" className={`${anek.variable} ${hind.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">
          {bn.nav.skip}
        </a>
        <ToastProvider>
          <Chrome header={<Header banner={settings.maintenance_banner} />} footer={<Footer settings={settings} />}>{children}</Chrome>
          <WhatsAppFab number={settings.admin_whatsapp} />
        </ToastProvider>
        <JsonLd data={[organizationLd(sameAs, settings.support_email ?? undefined), websiteLd()]} />
      </body>
    </html>
  );
}
