import { headers } from "next/headers";
import Link from "next/link";
import { products } from "@/content/products";
import { arabicProducts } from "@/content/products.ar";
import { breadcrumbs } from "@/lib/schema";
import { briefFromPlan } from "@/lib/planning";
import { integrationConfigReady } from "@/lib/security";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { ContactForm } from "./ContactForm";
import { ContactIllustration } from "./ContactIllustration";
import { Breadcrumbs } from "./Sections";
import { JsonLd } from "./JsonLd";
import { Icon } from "./Icon";

type ContactExperienceProps = {
  locale?: Locale;
  product?: string;
  plan?: string;
  nonce?: string;
};

export async function ContactExperience({
  locale = "en",
  product,
  plan,
  nonce,
}: ContactExperienceProps) {
  const t = (en: string, ar: string) => text(locale, en, ar);
  const items = locale === "ar" ? arabicProducts : products;
  const selected = items.some((item) => item.slug === product)
    ? product!
    : "general";
  const requestNonce = nonce ?? (await headers()).get("x-nonce") ?? undefined;
  const href = (path: string) => localizedPath(path, locale);

  return (
    <>
      <div className="container contact-page">
        <Breadcrumbs label={t("Contact us", "تواصل معنا")} locale={locale} />
        <section className="page-hero contact-hero contact-page-hero">
          <span className="eyebrow">{t("CONTACT MYRLINK", "تواصل مع MYRLINK")}</span>
          <h1>{t("Let’s talk about what you need.", "لنتحدث عمّا تحتاج إليه.")}</h1>
          <p>
            {t(
              "Tell us what you’re looking for and share a few details about your project. Our team will help you take the next step.",
              "أخبرنا بما تبحث عنه وشاركنا بعض التفاصيل عن مشروعك. سيساعدك فريقنا في تحديد الخطوة التالية.",
            )}
          </p>
          <div className="contact-hero-actions">
            <a className="button" href="#contact-form">
              {t("Send an enquiry", "أرسل استفسارك")}
              <Icon name="arrow" />
            </a>
          </div>
          <ContactIllustration locale={locale} />
        </section>
      </div>

      <section className="tinted-section contact-channel-section">
        <div className="container section">
          <div className="section-heading contact-section-heading">
            <div className="contact-section-title">
              <span className="eyebrow">{t("OUR OFFERINGS", "خدماتنا")}</span>
              <h2>{t("Explore what we offer", "استكشف ما نقدمه")}</h2>
            </div>
            <p>
              {t(
                "Choose an offering to learn more, or tell us about your requirements in the enquiry form.",
                "اختر خدمة لمعرفة المزيد، أو أخبرنا بمتطلباتك عبر نموذج الاستفسار.",
              )}
            </p>
          </div>
          <div className="contact-options-grid">
            {items.map((item) => (
              <article className="contact-option-card" key={item.slug}>
                <span className="contact-option-icon">
                  <Icon name={item.icon} />
                </span>
                <h3>{item.label}</h3>
                <p>{item.description}</p>
                <Link href={href(`/${item.slug}`)}>
                  {t("Explore", "استكشف")}
                  <Icon name="arrow" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container section contact-form-section" id="contact-form">
        <div className="contact-form-intro">
          <span className="eyebrow">{t("SEND US A MESSAGE", "أرسل لنا رسالة")}</span>
          <h2>{t("Tell us about your project.", "أخبرنا عن مشروعك.")}</h2>
          <p>
            {t(
              "Share a few details and our team will help point you in the right direction.",
              "شاركنا بعض التفاصيل وسنساعدك في تحديد الخطوة المناسبة.",
            )}
          </p>
        </div>
        <ContactForm
          locale={locale}
          nonce={requestNonce}
          defaultProduct={selected}
          defaultMessage={briefFromPlan(plan, selected, locale)}
          ready={integrationConfigReady()}
        />
      </section>

      <div className="container">
        <JsonLd data={breadcrumbs(t("Contact us", "تواصل معنا"), href("/contact"))} />
      </div>
    </>
  );
}
