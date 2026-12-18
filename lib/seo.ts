import type { Metadata } from "next";
import { siteConfig } from "./siteConfig";
import { basePath, localizedPath, localeFromPath } from "./i18n";
export function metadata(
  title: string,
  description: string,
  path: string,
  noindex = false,
): Metadata {
  const url = new URL(path, siteConfig.url).href;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: new URL(basePath(path), siteConfig.url).href,
        "ar-SA": new URL(localizedPath(basePath(path), "ar"), siteConfig.url)
          .href,
        "x-default": new URL(basePath(path), siteConfig.url).href,
      },
    },
    robots:
      noindex || !siteConfig.production
        ? { index: false, follow: false }
        : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: siteConfig.name,
      locale: localeFromPath(path) === "ar" ? "ar_SA" : "en_US",
      alternateLocale: localeFromPath(path) === "ar" ? ["en_US"] : ["ar_SA"],
      images: [
        {
          url: `/og/${basePath(path) === "/" ? "home" : basePath(path).slice(1)}`,
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} business technology`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        `/og/${basePath(path) === "/" ? "home" : basePath(path).slice(1)}`,
      ],
    },
  };
}
