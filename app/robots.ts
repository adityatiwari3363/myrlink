import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/siteConfig";
export default function robots(): MetadataRoute.Robots {
  return siteConfig.production
    ? {
        rules: { userAgent: "*", allow: "/", disallow: "/api/" },
        sitemap: `${siteConfig.url}/sitemap.xml`,
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
