import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { publicRoutes } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((path) => ({ url: `${siteConfig.siteUrl}${path === "/" ? "" : path}` }));
}
