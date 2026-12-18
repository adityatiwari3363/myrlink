"use client";
import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import Link from "next/link";
import { useLocale } from "./LocaleProvider";
import { localizedPath, text } from "@/lib/i18n";
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("myrlink:consent", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("myrlink:consent", callback);
  };
}
function snapshot() {
  try {
    return localStorage.getItem("myrlink:consent");
  } catch {
    return "rejected";
  }
}
export function setConsent(value: "accepted" | "rejected") {
  try {
    localStorage.setItem("myrlink:consent", value);
  } catch {
    /* Storage unavailable: analytics stays off. */
  }
  window.dispatchEvent(new Event("myrlink:consent"));
}
export function ConsentBanner({ nonce }: { nonce?: string }) {
  const locale = useLocale();
  const consent = useSyncExternalStore(subscribe, snapshot, () => "pending");
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  const configured = Boolean(ga && /^G-[A-Z0-9]{4,20}$/.test(ga));
  useEffect(() => {
    if (consent !== "accepted" || !configured) return;
    const click = (event: MouseEvent) => {
      const link = (event.target as Element)?.closest("a");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      const name = href.startsWith("tel:")
        ? "phone_click"
        : href.startsWith("mailto:")
          ? "email_click"
          : link.hasAttribute("download")
            ? "brochure_download"
            : link.textContent?.includes("Buy Now")
              ? "buy_now_click"
              : href.startsWith("/contact")
                ? "quote_request"
                : null;
      if (name) window.gtag?.("event", name);
    };
    const submit = () => window.gtag?.("event", "form_submit");
    document.addEventListener("click", click);
    window.addEventListener("myrlink:form-submit", submit);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("myrlink:form-submit", submit);
    };
  }, [consent, configured]);
  if (!configured) return null;
  if (consent === "accepted")
    return (
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${ga}`}
        nonce={nonce}
        strategy="afterInteractive"
        onReady={() => {
          window.dataLayer = window.dataLayer || [];
          window.gtag = (...args: unknown[]) => {
            window.dataLayer!.push(args);
          };
          window.gtag("js", new Date());
          window.gtag("config", ga, {
            send_page_view: true,
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
          });
        }}
      />
    );
  if (consent === "rejected" || consent === "pending") return null;
  return (
    <aside className="consent-banner" aria-label="Cookie preferences">
      <p>
        {text(
          locale,
          "Optional analytics helps us understand how this site is used. It stays off unless you accept. ",
          "تساعد التحليلات الاختيارية في فهم استخدام الموقع، ولا تفعل إلا بموافقتك. ",
        )}
        <Link href={localizedPath("/cookie-policy", locale)}>
          {text(locale, "Cookie details", "تفاصيل ملفات الارتباط")}
        </Link>
        .
      </p>
      <div className="consent-actions">
        <button onClick={() => setConsent("rejected")}>
          {text(locale, "Reject optional", "رفض الاختياري")}
        </button>
        <button onClick={() => setConsent("accepted")}>
          {text(locale, "Accept analytics", "قبول التحليلات")}
        </button>
      </div>
    </aside>
  );
}
export function CookiePreferences() {
  const locale = useLocale();
  return (
    <button
      className="text-button"
      onClick={() => {
        setConsent("rejected");
        for (const cookie of document.cookie.split(";")) {
          const name = cookie.split("=")[0].trim();
          if (name === "_ga" || name.startsWith("_ga_")) {
            const parts = location.hostname.split(".");
            for (let i = 0; i < parts.length - 1; i++) {
              const domain = parts.slice(i).join(".");
              document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}; SameSite=Lax`;
            }
            document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
          }
        }
        window.location.reload();
      }}
    >
      {text(
        locale,
        "Turn off optional analytics",
        "إيقاف التحليلات الاختيارية",
      )}
    </button>
  );
}
