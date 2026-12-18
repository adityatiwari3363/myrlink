import Link from "next/link";
import { products } from "@/content/products";
import { arabicProducts } from "@/content/products.ar";
import { siteConfig } from "@/lib/siteConfig";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
import { HeaderNav } from "./HeaderNav";
import { Preferences } from "./Preferences";
import { MobileNav } from "./MobileNav";
import { BrandLogo } from "./BrandLogo";
import { GlobalSearch } from "./GlobalSearch";
import { FooterSocialLinks } from "./FooterSocialLinks";
export function Header({
  locale = "en",
  theme = "light",
}: {
  locale?: Locale;
  theme?: "light" | "dark";
}) {
  return (
    <header className="site-header">
      <div className="enterprise-utility">
        <div className="container">
          <span>
            {text(
              locale,
              "Enterprise technology. Connected thinking.",
              "تقنيات الأعمال. رؤية مترابطة.",
            )}
          </span>
          <Link href={localizedPath("/login", locale)}>
            {text(locale, "Customer login", "دخول العملاء")} ↗
          </Link>
          <Link
            className="utility-register"
            href={localizedPath("/register", locale)}
          >
            {text(locale, "Register", "تسجيل")}
          </Link>
          <div className="utility-contact-links">
            <a
              href={`mailto:${siteConfig.email}`}
              aria-label={siteConfig.email}
            >
              <Icon name="mail" />
              <span>{siteConfig.email}</span>
            </a>
            <a href={`tel:${siteConfig.phone}`} aria-label={siteConfig.phone}>
              <Icon name="phone" />
              <span>{siteConfig.phone}</span>
            </a>
            <span className="utility-location">
              <Icon name="location" />
              <span>{text(locale, "Saudi Arabia", "السعودية")}</span>
            </span>
          </div>
        </div>
      </div>
      <div className="container header-inner">
        <div className="header-nav-frame">
          <Link
            href={localizedPath("/", locale)}
            className="brand"
            aria-label={text(
              locale,
              `${siteConfig.name} home`,
              `${siteConfig.name} الرئيسية`,
            )}
          >
            <BrandLogo />
          </Link>
          <HeaderNav />
          <Preferences initialTheme={theme} />
          <div className="header-account-links">
            <Link
              className="button header-contact"
              href={localizedPath("/contact", locale)}
            >
              {text(locale, "Contact us", "تواصل معنا")} <Icon name="arrow" />
            </Link>
          </div>
        </div>
        <GlobalSearch />
        <MobileNav />
      </div>
    </header>
  );
}
export function Footer({ locale = "en" }: { locale?: Locale }) {
  const items = locale === "ar" ? arabicProducts : products;
  const link = (path: string) => localizedPath(path, locale);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href={link("/")} className="brand">
              <BrandLogo />
            </Link>
            <p>
              {text(
                locale,
                "Technology that connects your people, places and possibilities.",
                "تقنية تربط فريقك ومواقعك وإمكانات عملك.",
              )}
            </p>
            <FooterSocialLinks locale={locale} />
          </div>
          <nav className="footer-links" aria-labelledby="footer-solutions">
            <h2 id="footer-solutions">
              {text(locale, "Our solutions", "حلولنا")}
            </h2>
            {items.map((p) => (
              <Link href={link("/" + p.slug)} key={p.slug}>
                {p.label}
              </Link>
            ))}
          </nav>
          <nav className="footer-links" aria-labelledby="footer-company">
            <h2 id="footer-company">{text(locale, "Company", "الشركة")}</h2>
            <Link href={link("/login")}>
              {text(locale, "Login", "تسجيل الدخول")}
            </Link>
            <Link href={link("/register")}>
              {text(locale, "Register your company", "تسجيل شركتك")}
            </Link>
            <Link href={link("/about")}>
              {text(locale, "About us", "من نحن")}
            </Link>
            <Link href={link("/about#our-approach")}>
              {text(locale, "Our approach", "منهجيتنا")}
            </Link>
            <Link href={link("/contact")}>
              {text(locale, "Contact us", "تواصل معنا")}
            </Link>
          </nav>
          <div className="footer-note">
            <h2>{text(locale, "Get in touch", "تواصل معنا")}</h2>
            <div className="footer-contact">
              {siteConfig.email && (
                <a href={`mailto:${siteConfig.email}`}>
                  <Icon name="mail" />
                  <bdi>{siteConfig.email}</bdi>
                </a>
              )}
              {siteConfig.phone && (
                <a href={`tel:${siteConfig.phone}`}>
                  <Icon name="phone" />
                  <bdi dir="ltr">{siteConfig.phone}</bdi>
                </a>
              )}
            </div>
            <Link className="footer-cta" href={link("/contact")}>
              {text(locale, "Talk to our team", "تحدث إلى فريقنا")}
              <Icon name="arrow" />
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {siteConfig.name}.{" "}
            {text(locale, "All rights reserved.", "جميع الحقوق محفوظة.")}
          </span>
          <div>
            <Link href={link("/privacy-policy")}>
              {text(locale, "Privacy", "الخصوصية")}
            </Link>
            <Link href={link("/terms")}>{text(locale, "Terms", "الشروط")}</Link>
            <Link href={link("/cookie-policy#preferences")}>
              {text(locale, "Cookie settings", "إعدادات الخصوصية")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
