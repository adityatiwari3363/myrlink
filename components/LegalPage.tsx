import { legalPages } from "@/content/legal";
import { metadata } from "@/lib/seo";
import { Breadcrumbs } from "./Sections";
import { CookiePreferences } from "./ConsentBanner";
import { JsonLd } from "./JsonLd";
import { breadcrumbs } from "@/lib/schema";
type Slug = keyof typeof legalPages;
// The slug is a closed union selected only by static route modules.
/* eslint-disable security/detect-object-injection */
export function legalMetadata(slug: Slug) {
  const p = legalPages[slug];
  return metadata(
    slug === "privacy-policy"
      ? "Privacy policy and how we handle your information"
      : slug === "terms"
        ? "Website terms, service scope and commercial details"
        : "Cookie policy and your website privacy preferences",
    p.description,
    `/${slug}`,
  );
}
export function LegalPage({ slug }: { slug: Slug }) {
  const p = legalPages[slug];
  return (
    <div className="container">
      <Breadcrumbs label={p.title} />
      <section className="page-hero">
        <span className="eyebrow">CLEAR INFORMATION, INFORMED CHOICES</span>
        <h1>{p.title}</h1>
        <p>
          Last updated: 15 December 2026. Draft for operator review before
          launch.
        </p>
      </section>
      <article className="prose section">
        {p.sections.map(([title, body]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
        {slug === "cookie-policy" && (
          <section id="preferences">
            <h2>Your preferences</h2>
            <CookiePreferences />
          </section>
        )}
      </article>
      <JsonLd data={breadcrumbs(p.title, `/${slug}`)} />
    </div>
  );
}
