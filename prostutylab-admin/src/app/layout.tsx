import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/client";

const anek = Anek_Bangla({ subsets: ["bengali", "latin"], weight: ["600", "700"], display: "swap", variable: "--font-anek" });
const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-hind" });

export const metadata: Metadata = {
  title: { default: "ProstutyLab Admin", template: "%s | ProstutyLab Admin" },
  robots: { index: false, follow: false, nocache: true },
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/brand/icon.png", type: "image/png" }], apple: "/brand/apple-icon.png" },
};
export const viewport: Viewport = { themeColor: "#067647", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anek.variable} ${hind.variable}`}>
      <body className="min-h-dvh bg-surface text-ink-900"><ToastProvider>{children}</ToastProvider></body>
    </html>
  );
}
