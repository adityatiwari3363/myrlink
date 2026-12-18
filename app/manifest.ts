import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/siteConfig";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8fd",
    theme_color: "#111466",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
