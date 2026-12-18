import { metadata } from "@/lib/seo";
import { HomePage } from "@/components/HomePage";
import { siteConfig } from "@/lib/siteConfig";
export const generateMetadata = () =>
  metadata(
    `Business technology, thoughtfully connected | ${siteConfig.shortName}`,
    "Connect your workplace with business phone systems, IP surveillance and custom software. Explore practical technology for the way your business works.",
    "/",
  );
export default async function Page() {
  return <HomePage />;
}
