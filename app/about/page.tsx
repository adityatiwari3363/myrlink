import Link from "next/link";
import { metadata } from "@/lib/seo";
import { Breadcrumbs, CTA } from "@/components/Sections";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/schema";
import { siteConfig } from "@/lib/siteConfig";
import { AboutIllustration } from "@/components/AboutIllustration";
export const generateMetadata = () =>
  metadata(
    "A thoughtful approach to business technology",
    `Learn about ${siteConfig.shortName}'s approach to connected business technology: understand your requirements, define a clear scope and plan implementation with care.`,
    "/about",
  );
export default function About() {
  return (
    <>
      <div className="container">
        <Breadcrumbs label="About us" />
        <section className="page-hero about-hero">
          <span className="eyebrow">THE THINKING BEHIND THE TECHNOLOGY</span>
          <h1>
            Good solutions start
            <br />
            with understanding.
          </h1>
          <p>
            We’re building a place where businesses can explore communication,
            surveillance and software together — with clarity about what each
            solution needs to do.
          </p>
          <AboutIllustration />
        </section>
      </div>
      <section className="tinted-section" id="our-approach">
        <div className="section container two-column">
          <div>
            <span className="eyebrow">OUR APPROACH</span>
            <h2>
              Start with the business.
              <br />
              Then choose the technology.
            </h2>
          </div>
          <div className="prose">
            <p>
              A better phone system begins with the way your team handles calls.
              A surveillance plan begins with the site and its privacy needs.
              Custom software begins with the workflow.
            </p>
            <p>
              That’s the approach behind {siteConfig.shortName}: understand the
              requirement, explain the choices and agree a practical scope
              before implementation.
            </p>
            <p>
              Company history, team profiles and certification details will be
              published after verification. We do not present unverified
              customer numbers, partnerships or awards.
            </p>
            <Link className="text-link" href="/contact">
              Tell us about your business →
            </Link>
          </div>
        </div>
      </section>
      <div className="section">
        <CTA />
      </div>
      <JsonLd data={breadcrumbs("About us", "/about")} />
    </>
  );
}
