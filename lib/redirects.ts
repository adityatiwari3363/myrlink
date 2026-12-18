export const legacyRedirects: Record<string, string> = {
  "/products/ip-pbx": "/ip-pbx",
  "/products/cctv": "/ip-cctv",
  "/software": "/custom-software",
};
export function safeInvoicingUrl(
  raw = process.env.NEXT_PUBLIC_INVOICING_APP_URL,
  hosts = process.env.INVOICING_ALLOWED_HOSTS,
): string | null {
  if (!raw || !hosts) return null;
  try {
    const url = new URL(raw);
    const allowed = hosts
      .split(",")
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !allowed.includes(url.hostname.toLowerCase())
    )
      return null;
    url.search = "";
    url.hash = "";
    url.searchParams.set("utm_source", "myrlink");
    url.searchParams.set("utm_medium", "website");
    return url.href;
  } catch {
    return null;
  }
}
