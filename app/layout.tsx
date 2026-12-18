import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers, cookies } from "next/headers";
import { Header, Footer } from "@/components/Chrome";
import { JsonLd } from "@/components/JsonLd";
import { ConsentBanner } from "@/components/ConsentBanner";
import { organization, website } from "@/lib/schema";
import { siteConfig } from "@/lib/siteConfig";
import { LocaleProvider } from "@/components/LocaleProvider";
import { LanguageWelcome } from "@/components/Preferences";
import { AuthHeader, AuthFooter } from "@/components/auth/AuthChrome";
import "./globals.css";
import "./experience.css";
import "./interactions.css";
import "./account.css";
import "./enterprise.css";
const oxygen = localFont({
  src: "../public/fonts/oxygen-light.ttf",
  variable: "--font-oxygen",
  weight: "300",
  display: "swap",
});
const arabic = localFont({
  src: "../public/fonts/ibm-plex-sans-arabic-regular.ttf",
  variable: "--font-arabic",
  weight: "400",
  display: "swap",
  preload: false,
});
const inter = localFont({
  src: "../public/fonts/inter-latin-variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const spaceGrotesk = localFont({
  src: "../public/fonts/space-grotesk-latin-variable.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Business technology, thoughtfully connected`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10135c",
};
export const dynamic = "force-dynamic";
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers();
  const nonce = requestHeaders.get("x-nonce") || undefined;
  const locale = requestHeaders.get("x-site-locale") === "ar" ? "ar" : "en";
  const preferences = await cookies();
  const theme =
    preferences.get("myrlink_theme")?.value === "dark" ? "dark" : "light";
  const preferredLocale = preferences.get("myrlink_locale")?.value;
  const workspace = /^\/(ar\/)?dashboard(?:\/|$)/.test(
    requestHeaders.get("x-site-path") || "",
  );
  const accountEntry =
    /^\/(ar\/)?(login|register|forgot-password|reset-password|verify-email|unauthorized)$/.test(
      requestHeaders.get("x-site-path") || "",
    );
  return (
    <html
      className={`${inter.variable} ${spaceGrotesk.variable} ${oxygen.variable} ${arabic.variable}`}
      lang={locale === "ar" ? "ar-SA" : "en"}
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-theme={theme}
    >
      <body>
        <LocaleProvider locale={locale}>
          <a className="skip-link" href="#main">
            {locale === "ar" ? "انتقل إلى المحتوى" : "Skip to content"}
          </a>
          {!workspace &&
            (accountEntry ? (
              <AuthHeader locale={locale} theme={theme} />
            ) : (
              <Header locale={locale} theme={theme} />
            ))}
          <main id="main">{children}</main>
          {!workspace &&
            (accountEntry ? (
              <AuthFooter locale={locale} />
            ) : (
              <Footer locale={locale} />
            ))}
          {process.env.NEXT_PUBLIC_GA_ID && <ConsentBanner nonce={nonce} />}
          <JsonLd data={[organization, website]} />
          <LanguageWelcome
            show={preferredLocale !== "en" && preferredLocale !== "ar"}
          />
        </LocaleProvider>
      </body>
    </html>
  );
}
