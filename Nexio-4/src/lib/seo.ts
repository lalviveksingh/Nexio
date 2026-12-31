import type { Metadata } from "next";

/** True only in the static GitHub Pages demo build — a duplicate that search engines must not index. */
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/** Shared Open Graph values. Paths are resolved against `metadataBase` (the canonical site URL). */
export const openGraphBase = {
  siteName: "NEXIO R&D Tech",
  type: "website" as const,
  locale: "en_IN",
  images: [{ url: "/assets/brand/og-image.png", width: 1200, height: 630, alt: "NEXIO R&D Tech" }],
};

/** Canonical URL and matching og:url for one route (Next.js replaces, not merges, `openGraph`). */
export function pageUrl(path: string): Pick<Metadata, "alternates" | "openGraph"> {
  return { alternates: { canonical: path }, openGraph: { ...openGraphBase, url: path } };
}

/** Public routes, used by the sitemap. */
export const publicRoutes = ["/", "/about", "/products-services", "/classroom-solutions", "/interactive-flat-panels", "/classroom-studio", "/contact"];
