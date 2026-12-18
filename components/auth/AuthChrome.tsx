import Link from "next/link";
import { BrandLogo } from "../BrandLogo";
import { Preferences } from "../Preferences";
import { localizedPath, text, type Locale } from "@/lib/i18n";
export function AuthHeader({
  locale,
  theme,
}: {
  locale: Locale;
  theme: "light" | "dark";
}) {
  return (
    <header className="account-entry-header">
      <div className="container">
        <Link
          href={localizedPath("/", locale)}
          aria-label={text(locale, "MYRLINK home", "MYRLINK الرئيسية")}
        >
          <BrandLogo />
        </Link>
        <Link className="account-back" href={localizedPath("/", locale)}>
          {text(locale, "Back to website", "العودة للموقع")} ↗
        </Link>
        <Preferences initialTheme={theme} />
      </div>
    </header>
  );
}
export function AuthFooter({ locale }: { locale: Locale }) {
  return (
    <footer className="account-entry-footer container">
      <span>© {new Date().getFullYear()} MYRLINK</span>
      <div>
        <Link href={localizedPath("/terms", locale)}>
          {text(locale, "Terms of Service", "شروط الخدمة")}
        </Link>
        <Link href={localizedPath("/privacy-policy", locale)}>
          {text(locale, "Privacy Policy", "سياسة الخصوصية")}
        </Link>
        <Link href={localizedPath("/contact", locale)}>
          {text(locale, "Need help?", "تحتاج مساعدة؟")}
        </Link>
      </div>
    </footer>
  );
}
