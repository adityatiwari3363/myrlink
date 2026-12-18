export type Locale = "en" | "ar";
export const accountPaths = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/unauthorized",
  "/dashboard",
] as const;
export const publicPaths = [
  "/",
  "/ip-pbx",
  "/ip-cctv",
  "/custom-software",
  "/invoicing-system",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/cookie-policy",
  "/thank-you",
] as const;
export function basePath(path: string): string {
  return path === "/ar" ? "/" : path.startsWith("/ar/") ? path.slice(3) : path;
}
export function localizedPath(path: string, locale: Locale): string {
  if (!path.startsWith("/") || path.startsWith("//"))
    return locale === "ar" ? "/ar" : "/";
  return locale === "ar" ? `/ar${path === "/" ? "" : path}` : path;
}
export function localeFromPath(path: string): Locale {
  return path === "/ar" || path.startsWith("/ar/") ? "ar" : "en";
}
export function text(locale: Locale, english: string, arabic: string): string {
  return locale === "ar" ? arabic : english;
}
export const productLabels = {
  en: ["IP-PBX", "IP CCTV", "Custom software", "Invoicing system"],
  ar: [
    "المقسم الهاتفي IP-PBX",
    "كاميرات IP",
    "البرمجيات المخصصة",
    "نظام الفوترة",
  ],
} as const;
