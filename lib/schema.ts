import { siteConfig } from "./siteConfig";
export type StructuredData = {
  "@context"?: string;
  "@type": string;
  [key: string]: unknown;
};
export function serializeJsonLd(data: StructuredData | StructuredData[]) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
export const organization: StructuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  url: siteConfig.url,
};
export const website: StructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: siteConfig.url,
};
export function breadcrumbs(name: string, path: string): StructuredData {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: path.startsWith("/ar") ? "الرئيسية" : "Home",
        item: siteConfig.url + (path.startsWith("/ar") ? "/ar" : ""),
      },
      {
        "@type": "ListItem",
        position: 2,
        name,
        item: `${siteConfig.url}${path}`,
      },
    ],
  };
}
