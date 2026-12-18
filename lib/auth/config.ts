import "server-only";
export function authConfig() {
  const origin = new URL(process.env.AUTH_ORIGIN || "http://localhost:3000");
  const issuer = new URL(
    process.env.OIDC_ISSUER || "http://localhost:8080/realms/gulf-support",
  );
  const api = new URL(process.env.PLATFORM_API_URL || "http://127.0.0.1:4100");
  const production = process.env.SITE_ENV === "production";
  for (const url of [origin, issuer, api]) {
    if (url.username || url.password || url.search || url.hash)
      throw new Error("Invalid authentication configuration");
    if (
      url.protocol !== "https:" &&
      !(
        !production &&
        url.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(url.hostname)
      )
    )
      throw new Error("HTTPS is required");
  }
  if (origin.pathname !== "/" || api.pathname !== "/")
    throw new Error("Origins must not contain paths");
  if (
    !process.env.OIDC_CLIENT_SECRET ||
    !/^[a-f0-9]{64}$/.test(process.env.AUTH_SESSION_KEY || "")
  )
    throw new Error("Authentication is not configured");
  return {
    origin: origin.origin,
    issuer: issuer.href.replace(/\/$/, ""),
    api: api.origin,
    clientId: process.env.OIDC_CLIENT_ID || "gulf-web",
    clientSecret: process.env.OIDC_CLIENT_SECRET,
    secure: origin.protocol === "https:",
    production,
  };
}
export const sessionCookie = "gulf_session";
export const flowCookie = "gulf_auth_flow";
export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: authConfig().secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
