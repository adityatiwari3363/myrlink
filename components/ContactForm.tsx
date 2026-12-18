"use client";
import { useRef, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { products } from "@/content/products";
import { arabicProducts } from "@/content/products.ar";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import {
  countWords,
  MAX_CONTACT_MESSAGE_CHARACTERS,
  MAX_CONTACT_WORDS,
} from "@/lib/contactLimits";
type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}
export function ContactForm({
  nonce,
  defaultProduct = "general",
  ready = false,
  locale = "en",
  defaultMessage = "",
}: {
  nonce?: string;
  defaultProduct?: string;
  ready?: boolean;
  locale?: Locale;
  defaultMessage?: string;
}) {
  const t = (en: string, ar: string) => text(locale, en, ar);
  const items = locale === "ar" ? arabicProducts : products;
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [token, setToken] = useState("");
  const [messageWords, setMessageWords] = useState(() =>
    countWords(defaultMessage),
  );
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  function renderWidget() {
    if (widget.current && window.turnstile && widgetId.current === null)
      widgetId.current = window.turnstile.render(widget.current, {
        sitekey: siteKey,
        action: "contact",
        callback: (value: string) => setToken(value),
        language: locale === "ar" ? "ar" : "en",
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
  }
  function completeMessage(fields: FormData) {
    const value = (name: string) => {
      const field = fields.get(name);
      return typeof field === "string" ? field.trim() : "";
    };
    const selectedServices = fields
      .getAll("interest")
      .filter((field): field is string => typeof field === "string")
      .map(
        (interest) =>
          items.find((item) => item.slug === interest)?.label ??
          (interest === "other" ? t("Other", "Ø£Ø®Ø±Ù‰") : ""),
      )
      .filter(Boolean);
    return [
      value("businessName") &&
        `${t("Business name", "Ø§Ø³Ù… Ø§Ù„Ø´Ø±ÙƒØ©")}: ${value("businessName")}`,
      value("location") && `${t("Location", "Ø§Ù„Ù…ÙˆÙ‚Ø¹")}: ${value("location")}`,
      selectedServices.length > 0 &&
        `${t("Services interested", "Ø§Ù„Ø®Ø¯Ù…Ø§Øª Ø§Ù„Ù…Ø·Ù„ÙˆØ¨Ø©")}: ${selectedServices.join(", ")}`,
      value("message"),
    ]
      .filter((line): line is string => typeof line === "string" && line.length > 0)
      .join("\n\n");
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const value = (name: string) => {
      const field = fields.get(name);
      return typeof field === "string" ? field.trim() : "";
    };
    const interests = fields
      .getAll("interest")
      .filter((field): field is string => typeof field === "string");
    const product =
      interests.find((interest) => items.some((item) => item.slug === interest)) ??
      "general";
    const serviceNames = interests
      .map(
        (interest) =>
          items.find((item) => item.slug === interest)?.label ??
          (interest === "other" ? t("Other", "أخرى") : ""),
      )
      .filter(Boolean);
    const message = [
      value("businessName") &&
        `${t("Business name", "اسم الشركة")}: ${value("businessName")}`,
      value("location") && `${t("Location", "الموقع")}: ${value("location")}`,
      serviceNames.length > 0 &&
        `${t("Services interested", "الخدمات المطلوبة")}: ${serviceNames.join(", ")}`,
      value("message"),
    ]
      .filter((line): line is string => typeof line === "string" && line.length > 0)
      .join("\n\n");
    const wordCount = countWords(message);
    if (wordCount > MAX_CONTACT_WORDS) {
      setMessageWords(wordCount);
      setStatus(
        t(
          "Please keep the complete enquiry within 200 words.",
          "يرجى إبقاء كامل الاستفسار ضمن 200 كلمة.",
        ),
      );
      return;
    }
    setPending(true);
    setStatus("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: value("name"),
          email: value("email"),
          phone: value("phone"),
          product,
          message,
          website: value("website"),
          consent: fields.get("consent") === "on",
          turnstileToken: token,
        }),
        signal: AbortSignal.timeout(20000),
      });
      const data = (await response.json()) as { message?: string };
      setStatus(
        locale === "ar"
          ? response.ok
            ? "شكراً، تم استلام استفسارك."
            : response.status === 429
              ? "يرجى الانتظار قبل المحاولة مرة أخرى."
              : response.status === 400
                ? "تحقق من البيانات وأكمل التحقق ثم أعد المحاولة."
                : "خدمة الاستفسارات غير متاحة مؤقتاً. يرجى المحاولة لاحقاً."
          : data.message || "Please try again later.",
      );
      if (response.ok) {
        form.reset();
        window.dispatchEvent(new CustomEvent("myrlink:form-submit"));
        router.push(localizedPath("/thank-you", locale));
      }
    } catch {
      setStatus(
        t(
          "Your enquiry could not be sent. Please try again later.",
          "تعذر إرسال الاستفسار. يرجى المحاولة لاحقاً.",
        ),
      );
    } finally {
      setPending(false);
      setToken("");
      if (widgetId.current && window.turnstile)
        window.turnstile.reset(widgetId.current);
    }
  }
  return (
    <form
      onSubmit={submit}
      onChange={(event) => {
        setMessageWords(countWords(completeMessage(new FormData(event.currentTarget))));
      }}
      className="contact-panel"
    >
      <h2>{t("Tell us what you have in mind.", "أخبرنا بما تخطط له.")}</h2>
      <p className="form-note">
        {t(
          "A few details are all we need to start. Please don’t send passwords, financial records or other sensitive information.",
          "نحتاج إلى بعض التفاصيل للبدء. لا ترسل كلمات مرور أو سجلات مالية أو معلومات حساسة.",
        )}
      </p>
      {!ready && (
        <p className="notice">
          {t(
            "The enquiry service is being prepared. Online submissions are currently unavailable.",
            "نعمل على تجهيز خدمة الاستفسارات. الإرسال عبر الموقع غير متاح حالياً.",
          )}
        </p>
      )}
      <div className="form-grid">
        <label className="field">
          {t("Your name", "الاسم")}
          <input name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label className="field">
          {t("Work email", "البريد الإلكتروني للعمل")}
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
        <label className="field">
          {t("Phone", "رقم الهاتف")} <span>{t("(optional)", "(اختياري)")}</span>
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            pattern="[+0-9 ()\-]*"
          />
        </label>
        <label className="field">
          {t("Business name", "اسم الشركة")} <span>{t("(optional)", "(اختياري)")}</span>
          <input
            name="businessName"
            autoComplete="organization"
            maxLength={120}
          />
        </label>
        <label className="field">
          {t("Your location (city/state)", "موقعك (المدينة/المنطقة)")}
          <input
            name="location"
            autoComplete="address-level2"
            required
            maxLength={120}
          />
        </label>
        <fieldset className="field field-wide contact-interests">
          <legend>{t("Services interested", "الخدمات التي تهتم بها")}</legend>
          <div className="contact-interest-options">
            {items.map((item) => (
              <label key={item.slug}>
                <input
                  type="checkbox"
                  name="interest"
                  value={item.slug}
                  defaultChecked={item.slug === defaultProduct}
                />
                {item.label}
              </label>
            ))}
            <label>
              <input type="checkbox" name="interest" value="other" />
              {t("Other", "أخرى")}
            </label>
          </div>
        </fieldset>
        <label className="field field-wide">
          {t("About your project", "عن مشروعك")}
          <textarea
            name="message"
            defaultValue={defaultMessage}
            aria-describedby="enquiry-message-help"
            required
            minLength={10}
            maxLength={MAX_CONTACT_MESSAGE_CHARACTERS}
            rows={5}
          />
          <span id="enquiry-message-help" className="message-counter">
            {t("At least 10 characters", "10 أحرف على الأقل")} ·{" "}
            {new Intl.NumberFormat(locale === "ar" ? "ar-SA" : "en").format(
              messageWords,
            )}{" "}
            / {new Intl.NumberFormat(locale === "ar" ? "ar-SA" : "en").format(
              MAX_CONTACT_WORDS,
            )} {t("words", "كلمة")}
          </span>
        </label>
        <label className="honeypot" aria-hidden="true">
          Website
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            maxLength={200}
          />
        </label>
      </div>
      <label className="form-note">
        <input type="checkbox" name="consent" required />{" "}
        {t(
          "I agree to be contacted about this enquiry and have read the ",
          "أوافق على التواصل بشأن هذا الاستفسار وقد قرأت ",
        )}
        <Link href={localizedPath("/privacy-policy", locale)}>
          {t("privacy policy", "سياسة الخصوصية")}
        </Link>
        .
      </label>
      {ready && siteKey && (
        <>
          <div ref={widget} className="turnstile-container" />
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
            strategy="afterInteractive"
            nonce={nonce}
            onReady={renderWidget}
          />
        </>
      )}
      <p className="form-note">
        {t(
          "No marketing subscription. Just a conversation about your requirements.",
          "لا يوجد اشتراك تسويقي. سنتواصل بشأن متطلباتك فقط.",
        )}
      </p>
      <button
        className="button"
        type="submit"
        disabled={!ready || !token || pending}
      >
        {pending
          ? t("Sending your enquiry…", "جارٍ إرسال الاستفسار…")
          : t("Send your enquiry →", "إرسال الاستفسار ←")}
      </button>
      <p role="status" aria-live="polite">
        {status && <span className="form-status">{status}</span>}
      </p>
    </form>
  );
}
