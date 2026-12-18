import { authFailure } from "@/lib/auth/http";
import { NextResponse } from "next/server";
import { authConfig, sessionCookie, cookieOptions } from "@/lib/auth/config";
import { loadSession } from "@/lib/auth/session";
import { removeRecord } from "@/lib/auth/store";
import {
  sameOrigin,
  boundedForm,
  csrfMatches,
  authReply,
} from "@/lib/auth/http";
import { identityProvider, oidc } from "@/lib/auth/oidc";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const session = await loadSession();
    if (!session) return authReply(401, "Sign in again");
    const body = await boundedForm(request);
    if (!csrfMatches(session.data.csrf, body.get("csrf")))
      return authReply(403, "Request rejected");
    await removeRecord("session:" + session.id);
    const c = authConfig();
    let location = new URL("/login?loggedOut=1", c.origin);
    try {
      const config = await identityProvider();
      if (session.data.refreshToken)
        await oidc.tokenRevocation(config, session.data.refreshToken, {
          token_type_hint: "refresh_token",
        });
      location = oidc.buildEndSessionUrl(config, {
        id_token_hint: session.data.idToken,
        post_logout_redirect_uri: c.origin + "/login?loggedOut=1",
      });
    } catch {
      /* Local logout remains effective during provider outage. */
    }
    const response = NextResponse.redirect(location, 303);
    response.cookies.set(sessionCookie, "", cookieOptions(0));
    return response;
  } catch (error) {
    return authFailure(error);
  }
}
