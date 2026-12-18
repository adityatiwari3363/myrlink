import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { siteConfig } from "./lib/siteConfig";
import { legacyRedirects } from "./lib/redirects";
import { localeFromPath } from "./lib/i18n";
export function proxy(request: NextRequest) {
  const nonce = randomBytes(24).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const pathname = request.nextUrl.pathname;
  // Next.js DevTools injects styles into its shadow root without a nonce.
  const hostname = request.headers
    .get("host")
    ?.toLowerCase()
    .replace(/:\d{1,5}$/, "");
  const localDev =
    dev &&
    process.env.SITE_ENV !== "production" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(hostname ?? "");
  // React reconstructs server-side call stacks in its development client.
  const devScripts = localDev ? " 'unsafe-eval'" : "";
  const devStyles = localDev ? " style-src-elem 'self' 'unsafe-inline';" : "";
  let logoutTarget = "";
  if (/^\/(ar\/)?dashboard(?:\/|$)/.test(pathname) && process.env.OIDC_ISSUER) {
    try {
      const issuer = new URL(process.env.OIDC_ISSUER);
      const local =
        process.env.SITE_ENV !== "production" &&
        issuer.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(issuer.hostname);
      if (
        !issuer.username &&
        !issuer.password &&
        !issuer.search &&
        !issuer.hash &&
        (issuer.protocol === "https:" || local)
      )
        logoutTarget =
          " " +
          issuer.href.replace(/\/$/, "") +
          "/protocol/openid-connect/logout";
    } catch {
      /* Invalid identity configuration adds no CSP exception. */
    }
  }
  const csp = `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${devScripts} https://challenges.cloudflare.com https://www.googletagmanager.com; style-src 'self' 'nonce-${nonce}'; style-src-attr 'none';${devStyles} img-src 'self' data: https://www.google-analytics.com; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com https://www.google-analytics.com https://region1.google-analytics.com; frame-src 'self' https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'${logoutTarget}; frame-ancestors 'none';${dev ? "" : " upgrade-insecure-requests;"}`;
  const normalized =
    legacyRedirects[pathname.toLowerCase()] ||
    pathname.toLowerCase().replace(/\/$/, "") ||
    "/";
  let response: NextResponse;
  if (
    !pathname.startsWith("/api/") &&
    (normalized !== pathname ||
      (siteConfig.production && request.nextUrl.origin !== siteConfig.url))
  ) {
    const target = new URL(
      normalized,
      siteConfig.production ? siteConfig.url : request.nextUrl.origin,
    );
    response = NextResponse.redirect(target, 301);
  } else {
    const headers = new Headers(request.headers);
    headers.set("x-site-locale", localeFromPath(pathname));
    headers.set("x-site-path", pathname);
    headers.set("x-nonce", nonce);
    headers.set("Content-Security-Policy", csp);
    response = NextResponse.next({ request: { headers } });
  }
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Cache-Control", "private, no-store");
  if (!siteConfig.production)
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|og.svg|brochures/|media/|proposals/).*)",
  ],
};
