import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  authConfig,
  flowCookie,
  sessionCookie,
  cookieOptions,
} from "@/lib/auth/config";
import { identityProvider, oidc } from "@/lib/auth/oidc";
import { takeRecord, removeRecord } from "@/lib/auth/store";
import {
  opaque,
  saveSession,
  platformFetch,
  type Session,
} from "@/lib/auth/session";
type Flow = {
  state: string;
  nonce: string;
  verifier: string;
  locale: "en" | "ar";
  intent: string;
};
export async function GET(request: Request) {
  const c = authConfig();
  const jar = await cookies();
  let stage = "flow";
  try {
    const id = jar.get(flowCookie)?.value;
    if (!id || !/^[\w-]{43}$/.test(id)) throw new Error("Missing flow");
    const flow = await takeRecord<Flow>("flow:" + id);
    if (!flow) throw new Error("Expired flow");
    if (new URL(request.url).origin !== c.origin)
      throw new Error("Invalid callback origin");
    const callback = new URL(c.origin + "/api/v1/auth/callback");
    callback.search = new URL(request.url).search;
    const config = await identityProvider();
    stage = "exchange";
    const tokens = await oidc.authorizationCodeGrant(config, callback, {
      pkceCodeVerifier: flow.verifier,
      expectedState: flow.state,
      expectedNonce: flow.nonce,
      idTokenExpected: true,
    });
    const claims = tokens.claims();
    stage = "claims";
    if (
      !claims?.sub ||
      claims.email_verified !== true ||
      typeof claims.email !== "string" ||
      !tokens.id_token
    )
      throw new Error("Verified identity required");
    if (flow.intent === "recover") {
      // A recovery link is not a substitute for the normal password + MFA sign-in.
      if (tokens.refresh_token)
        await oidc.tokenRevocation(config, tokens.refresh_token, {
          token_type_hint: "refresh_token",
        });
      const response = NextResponse.redirect(
        new URL(
          (flow.locale === "ar" ? "/ar" : "") + "/login?recovered=1",
          c.origin,
        ),
      );
      response.cookies.set(flowCookie, "", cookieOptions(0));
      return response;
    }
    const data: Session = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      idToken: tokens.id_token,
      subject: claims.sub,
      email: claims.email,
      name: typeof claims.name === "string" ? claims.name : claims.email,
      csrf: opaque(),
      locale: flow.locale,
      expiresAt: Date.now() + 1800000,
      tokenExpiresAt: Date.now() + Number(tokens.expires_in ?? 60) * 1000,
    };
    const profile = await platformFetch(data, "/v1/auth/me");
    stage = "profile";
    if (!profile.ok) throw new Error("Profile unavailable");
    const body = (await profile.json()) as { memberships: { id: string }[] };
    data.tenantId = body.memberships[0]?.id;
    const sessionId = opaque();
    stage = "session";
    await saveSession(sessionId, data);
    const old = jar.get(sessionCookie)?.value;
    if (old) await removeRecord("session:" + old);
    const prefix = flow.locale === "ar" ? "/ar" : "";
    const response = NextResponse.redirect(
      new URL(prefix + (data.tenantId ? "/dashboard" : "/register"), c.origin),
    );
    response.cookies.set(sessionCookie, sessionId, cookieOptions(1800));
    response.cookies.set(flowCookie, "", cookieOptions(0));
    return response;
  } catch {
    console.warn(JSON.stringify({ event: "auth_callback_rejected", stage }));
    const response = NextResponse.redirect(
      new URL("/login?error=authentication", c.origin),
    );
    response.cookies.set(flowCookie, "", cookieOptions(0));
    return response;
  }
}
