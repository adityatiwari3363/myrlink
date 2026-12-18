import Link from "next/link";
import { Icon } from "./Icon";
import { localizedPath, text, type Locale } from "@/lib/i18n";
export function Breadcrumbs({
  label,
  locale = "en",
}: {
  label: string;
  locale?: Locale;
}) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <Link href={localizedPath("/", locale)}>
        {text(locale, "Home", "الرئيسية")}
      </Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{label}</span>
    </nav>
  );
}
export function FAQ({
  items,
  locale = "en",
  title,
}: {
  items: [string, string][];
  locale?: Locale;
  title?: string;
}) {
  return (
    <section className="section container faq-layout" id="faq">
      <div>
        <span className="eyebrow">
          {text(locale, "A LITTLE MORE CLARITY", "مزيد من الوضوح")}
        </span>
        <h2>
          {title ||
            text(
              locale,
              "Good questions. Straight answers.",
              "أسئلة مهمة. إجابات واضحة.",
            )}
        </h2>
      </div>
      <div>
        {items.map(([q, a], index) => (
          <details className="faq-item" key={q}>
            <summary>
              <span className="faq-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="faq-question">{q}</span>
              <span className="faq-toggle" aria-hidden="true">+</span>
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function CTA({
  locale = "en",
  title,
  href = "/contact",
  buttonLabel,
}: {
  locale?: Locale;
  title?: string;
  href?: string;
  buttonLabel?: string;
}) {
  return (
    <section className="container cta-wrap">
      <div className="cta-panel">
        <div>
          <span className="eyebrow">
            {text(locale, "YOUR NEXT CHAPTER", "مرحلتك التالية")}
          </span>
          <h2>
            {title ||
              text(
                locale,
                "Let’s make technology work for your business.",
                "لنجعل التقنية تعمل لصالح منشأتك.",
              )}
          </h2>
          <p>
            {text(
              locale,
              "Tell us where you are. We’ll help you explore what’s next.",
              "أخبرنا عن احتياجاتك لنساعدك في استكشاف الخطوة التالية.",
            )}
          </p>
        </div>
        <Link
          href={localizedPath(href, locale)}
          className="button button-light"
        >
          {buttonLabel || text(locale, "Start a conversation", "ابدأ محادثة")}{" "}
          <Icon name="arrow" />
        </Link>
      </div>
    </section>
  );
}
