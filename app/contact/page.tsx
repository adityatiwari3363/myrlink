import { ContactExperience } from "@/components/ContactExperience";
import { metadata } from "@/lib/seo";
import { siteConfig } from "@/lib/siteConfig";

export const generateMetadata = () =>
  metadata(
    "Contact MYRLINK | Business technology support",
    `Contact ${siteConfig.shortName} for customer support, sales, media enquiries or a project discussion.`,
    "/contact",
  );

export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; plan?: string }>;
}) {
  const { product, plan } = await searchParams;
  return <ContactExperience product={product} plan={plan} />;
}
