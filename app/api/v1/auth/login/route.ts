import { NextResponse } from "next/server";
import { authConfig, flowCookie, cookieOptions } from "@/lib/auth/config";
import { identityProvider, oidc } from "@/lib/auth/oidc";
import { putRecord, authLimit } from "@/lib/auth/store";
import { opaque } from "@/lib/auth/session";
import { authReply } from "@/lib/auth/http";
import { trustedClientIp } from "@/lib/rateLimit";
export async function GET(request: Request) {
  try {
    const c = authConfig();
    const query = new URL(request.url).searchParams;
    const locale = query.get("locale") === "ar" ? "ar" : "en";
    const intent =
      query.get("intent") === "register"
        ? "register"
        : query.get("intent") === "recover"
          ? "recover"
          : "login";
    if (!(await authLimit("start:" + trustedClientIp(request), 30, 600)))
      return authReply(429, "Please try again later");
    const config = await identityProvider();
    const id = opaque(),
      state = oidc.randomState(),
      nonce = oidc.randomNonce(),
      verifier = oidc.randomPKCECodeVerifier();
    await putRecord(
      "flow:" + id,
      { state, nonce, verifier, locale, intent },
      900,
    );
    const url = oidc.buildAuthorizationUrl(config, {
      redirect_uri: c.origin + "/api/v1/auth/callback",
      scope: "openid profile email",
      state,
      nonce,
      code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
      code_challenge_method: "S256",
      ui_locales: locale,
      ...(intent === "register" ? {} : { prompt: "login" }),
    });
    // Keycloak's supported registration entry uses the same code/PKCE/state flow.
    if (intent === "register")
      url.pathname = url.pathname.replace(/\/auth$/, "/registrations");
    const response = NextResponse.redirect(url);
    response.cookies.set(flowCookie, id, cookieOptions(900));
    return response;
  } catch {
    return authReply(
      503,
      "Secure sign-in is temporarily unavailable. Please try again later.",
    );
  }
}
