import { type Locale } from "@/lib/i18n";
import { CallRoutingDemo } from "./CallRoutingDemo";
import { StorageCalculator } from "./StorageCalculator";
import { ProjectBriefBuilder } from "./ProjectBriefBuilder";
import { InvoiceRoadmap } from "./InvoiceRoadmap";
import { DeploymentGuide } from "./DeploymentGuide";
export function ProductExperience({
  slug,
  locale = "en",
}: {
  slug: string;
  locale?: Locale;
}) {
  switch (slug) {
    case "ip-pbx":
      return (
        <>
          <CallRoutingDemo locale={locale} />
          <DeploymentGuide locale={locale} />
        </>
      );
    case "ip-cctv":
      return <StorageCalculator locale={locale} />;
    case "custom-software":
      return <ProjectBriefBuilder locale={locale} />;
    case "invoicing-system":
      return <InvoiceRoadmap locale={locale} />;
    default:
      return null;
  }
}
