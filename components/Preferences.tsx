"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  basePath,
  localizedPath,
  publicPaths,
  accountPaths,
  text,
  type Locale,
} from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";
import { Icon } from "./Icon";
import { siteConfig } from "@/lib/siteConfig";
function preference(name: "myrlink_locale" | "myrlink_theme", value: string) {
  document.cookie = `${name}=${value}; Path=/; Max-Age=15552000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}
function LanguageOptions({ onChoose, locale }: { onChoose?: () => void; locale?: Locale }) {
  const pathname = usePathname();
  const candidate = basePath(pathname);
  const path = [...publicPaths, ...accountPaths].some((p) => p === candidate)
    ? candidate
    : "/";
  // Language changes load a new document so server-rendered html lang/dir and metadata change together.
  // When Arabic is selected, place Arabic first in the list.
  const isArabic = locale === "ar";
  return (
    <>
      {isArabic ? (
        <a
          href={localizedPath(path, "ar")}
          lang="ar-SA"
          hrefLang="ar-SA"
          dir="rtl"
          onClick={() => {
            preference("myrlink_locale", "ar");
            onChoose?.();
          }}
        >
          <span className="language-code">ع</span>
          <span>
            العربية<small>المملكة العربية السعودية</small>
          </span>
        </a>
      ) : (
        <a
          href={localizedPath(path, "en")}
          lang="en"
          hrefLang="en"
          onClick={() => {
            preference("myrlink_locale", "en");
            onChoose?.();
          }}
        >
          <span className="language-code">EN</span>
          <span>
            English<small>English</small>
          </span>
        </a>
      )}
      {isArabic ? (
        <a
          href={localizedPath(path, "en")}
          lang="en"
          hrefLang="en"
          onClick={() => {
            preference("myrlink_locale", "en");
            onChoose?.();
          }}
        >
          <span className="language-code">EN</span>
          <span>
            English<small>English</small>
          </span>
        </a>
      ) : (
        <a
          href={localizedPath(path, "ar")}
          lang="ar-SA"
          hrefLang="ar-SA"
          dir="rtl"
          onClick={() => {
            preference("myrlink_locale", "ar");
            onChoose?.();
          }}
        >
          <span className="language-code">ع</span>
          <span>
            العربية<small>المملكة العربية السعودية</small>
          </span>
        </a>
      )}
    </>
  );
}
export function Preferences({
  initialTheme,
}: {
  initialTheme: "light" | "dark";
}) {
  const locale = useLocale();
  const [theme, setTheme] = useState(initialTheme);
  return (
    <div className="header-preferences">
      <details className="language-picker">
        <summary
          aria-label={text(
            locale,
            "EN — Choose language",
            "العربية — اختيار اللغة",
          )}
        >
          <Icon name="globe" />
          <span>{locale === "ar" ? "العربية" : "EN"}</span>
          <span aria-hidden="true">⌄</span>
        </summary>
        <div className="language-options">
          <LanguageOptions />
        </div>
      </details>
      <button
        className="theme-toggle"
        type="button"
        aria-label={text(
          locale,
          theme === "light" ? "Switch to dark mode" : "Switch to light mode",
          theme === "light" ? "تفعيل الوضع الداكن" : "تفعيل الوضع الفاتح",
        )}
        onClick={() => {
          const next = theme === "light" ? "dark" : "light";
          setTheme(next);
          preference("myrlink_theme", next);
          document.documentElement.dataset.theme = next;
          document
            .querySelector('meta[name="theme-color"]')
            ?.setAttribute("content", next === "dark" ? "#101329" : "#f7f8fd");
        }}
      >
        <Icon name={theme === "light" ? "moon" : "sun"} />
      </button>
    </div>
  );
}
export function LanguageWelcome({ show }: { show: boolean }) {
  const [open, setOpen] = useState(show);
  const panel = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement;
    panel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
      previousFocus.current?.focus();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="language-welcome-backdrop">
      <div
        ref={panel}
        className="language-welcome"
        role="dialog"
        aria-modal="true"
        aria-labelledby="choose-language-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            preference("myrlink_locale", "en");
            setOpen(false);
          }
          if (event.key === "Tab") {
            const links =
              panel.current?.querySelectorAll<HTMLAnchorElement>("a");
            if (!links?.length) return;
            const first = links[0],
              last = links[links.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <span className="welcome-globe">
          <Icon name="globe" />
        </span>
        <p className="eyebrow">
          WELCOME TO {siteConfig.shortName.toUpperCase()} · مرحباً بك
        </p>
        <h2 id="choose-language-title">Choose your language</h2>
        <p lang="ar-SA" dir="rtl">
          اختر اللغة المناسبة لك
        </p>
        <div className="welcome-language-options">
          <LanguageOptions onChoose={() => setOpen(false)} />
        </div>
        <p className="form-note">
          You can change this anytime in the header.
          <br />
          <span lang="ar-SA" dir="rtl">
            يمكنك تغيير اللغة في أي وقت من أعلى الصفحة.
          </span>
        </p>
      </div>
    </div>
  );
}
function subscribeMotion(callback: () => void) {
  window.addEventListener("myrlink:motion", callback);
  return () => window.removeEventListener("myrlink:motion", callback);
}
export function MotionControl({ locale = "en" }: { locale?: Locale }) {
  const paused = useSyncExternalStore(
    subscribeMotion,
    () => document.documentElement.dataset.motion === "paused",
    () => false,
  );
  return (
    <button
      className="motion-toggle"
      type="button"
      aria-label={text(
        locale,
        paused ? "Resume animations" : "Pause animations",
        paused ? "استئناف الحركة" : "إيقاف الحركة",
      )}
      onClick={() => {
        document.documentElement.dataset.motion = paused ? "running" : "paused";
        window.dispatchEvent(new Event("myrlink:motion"));
      }}
    >
      <Icon name={paused ? "play" : "pause"} />
    </button>
  );
}
