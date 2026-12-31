import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { IS_DEMO } from "@/lib/seo";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (IS_DEMO) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${siteConfig.siteUrl}/sitemap.xml` };
}
