import Link from "next/link";
import { metadata } from "@/lib/seo";
import { siteConfig } from "@/lib/siteConfig";
export const generateMetadata = () =>
  metadata(
    "Thank you for discussing your next business project",
    `Your enquiry has been submitted. Explore ${siteConfig.shortName}'s business phone systems, IP surveillance and custom software while you consider your next step.`,
    "/thank-you",
    true,
  );
export default function Page() {
  return (
    <section className="container empty-state">
      <span className="eyebrow">THE NEXT STEP STARTS HERE</span>
      <h1>Thanks for reaching out.</h1>
      <p>
        If you arrived here after submitting the form, your enquiry was accepted
        by our email delivery service.
      </p>
      <div>
        <Link className="button" href="/">
          Back to home →
        </Link>
      </div>
    </section>
  );
}
