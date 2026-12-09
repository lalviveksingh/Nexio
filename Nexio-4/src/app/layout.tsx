import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MotionProvider } from "@/components/Motion";
import { themeInitScript } from "@/lib/theme";
import { siteConfig } from "@/config/site";
import "./base.css";
import "./globals.css";
import "./v4.css";

const display = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: "NEXIO R&D Tech — Connected technology. Smarter learning.",
    template: "%s · NEXIO R&D Tech",
  },
  description:
    "NEXIO R&D Tech — IT products, integrated technology solutions, technical support and interactive classroom solutions with 4K interactive flat panel displays.",
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/favicon.svg` },
  openGraph: { siteName: "NEXIO R&D Tech", type: "website", locale: "en_IN", images: [{ url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/assets/brand/og-image.png`, width: 1200, height: 630, alt: "NEXIO R&D Tech" }] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-theme="light" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <MotionProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
