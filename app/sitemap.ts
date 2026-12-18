import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/siteConfig";
import { products } from "@/content/products";
import { localizedPath } from "@/lib/i18n";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    ...products.map((p) => `/${p.slug}`),
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/cookie-policy",
  ];
  return [
    ...paths,
    ...paths.map((path) => localizedPath(path || "/", "ar")),
  ].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: "2026-12-15",
    changeFrequency: "monthly",
    priority: path ? 0.7 : 1,
    alternates: {
      languages: {
        en: `${siteConfig.url}${path.startsWith("/ar") ? path.slice(3) || "/" : path || "/"}`,
        "ar-SA": `${siteConfig.url}${path.startsWith("/ar") ? path : localizedPath(path || "/", "ar")}`,
      },
    },
  }));
}
