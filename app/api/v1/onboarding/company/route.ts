import { authFailure } from "@/lib/auth/http";
import { NextResponse } from "next/server";
import { authConfig, sessionCookie, cookieOptions } from "@/lib/auth/config";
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
import { authLimit, removeRecord } from "@/lib/auth/store";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const s = await loadSession();
    if (!s) return authReply(401, "Authentication required");
    const form = await boundedForm(request);
    if (!csrfMatches(s.data.csrf, form.get("csrf")))
      return authReply(403, "Request rejected");
    if (
      [...form.keys()].some(
        (k) =>
          ![
            "csrf",
            "companyName",
            "country",
            "phone",
            "timeZone",
            "consent",
          ].includes(k),
      )
    )
      return authReply(400, "Unexpected field");
    if (!(await authLimit("onboard:" + s.data.subject, 5, 600)))
      return authReply(429, "Please try again later");
    const r = await platformFetch(s.data, "/v1/onboarding/company", {
      method: "POST",
      body: JSON.stringify({
        companyName: form.get("companyName"),
        country: form.get("country"),
        phone: form.get("phone"),
        timeZone: form.get("timeZone"),
        consent: form.get("consent") === "on",
      }),
    });
    const prefix = s.data.locale === "ar" ? "/ar" : "";
    if (!r.ok)
      return NextResponse.redirect(
        new URL(prefix + "/register?error=details", authConfig().origin),
        303,
      );
    const result = (await r.json()) as { tenantId: string };
    s.data.tenantId = result.tenantId;
    s.data.csrf = opaque();
    const id = opaque();
    await saveSession(id, s.data);
    await removeRecord("session:" + s.id);
    const response = NextResponse.redirect(
      new URL(prefix + "/dashboard", authConfig().origin),
      303,
    );
    response.cookies.set(
      sessionCookie,
      id,
      cookieOptions(Math.floor((s.data.expiresAt - Date.now()) / 1000)),
    );
    return response;
  } catch (error) {
    return authFailure(error);
  }
}
