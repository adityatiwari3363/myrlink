import { authFailure } from "@/lib/auth/http";
import { NextResponse } from "next/server";
import {
  loadSession,
  platformFetch,
  saveSession,
  opaque,
} from "@/lib/auth/session";
import {
  sameOrigin,
  boundedForm,
  csrfMatches,
  authReply,
} from "@/lib/auth/http";
import { authConfig, sessionCookie, cookieOptions } from "@/lib/auth/config";
import { removeRecord } from "@/lib/auth/store";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const s = await loadSession();
    if (!s) return authReply(401, "Authentication required");
    const form = await boundedForm(request);
    if (!csrfMatches(s.data.csrf, form.get("csrf")))
      return authReply(403, "Request rejected");
    const profile = await platformFetch(s.data, "/v1/auth/me");
    if (!profile.ok) return authReply(503, "Unavailable");
    const data = (await profile.json()) as { memberships: { id: string }[] };
    const id = form.get("tenantId");
    if (typeof id !== "string" || !data.memberships.some((m) => m.id === id))
      return authReply(404, "Not found");
    s.data.tenantId = id;
    s.data.csrf = opaque();
    const token = opaque();
    await saveSession(token, s.data);
    await removeRecord("session:" + s.id);
    const response = NextResponse.redirect(
      new URL(
        (s.data.locale === "ar" ? "/ar" : "") + "/dashboard",
        authConfig().origin,
      ),
      303,
    );
    response.cookies.set(
      sessionCookie,
      token,
      cookieOptions(Math.floor((s.data.expiresAt - Date.now()) / 1000)),
    );
    return response;
  } catch (error) {
    return authFailure(error);
  }
}
