import { authFailure } from "@/lib/auth/http";
import { NextResponse } from "next/server";
import { loadSession, platformFetch } from "@/lib/auth/session";
import {
  sameOrigin,
  boundedForm,
  csrfMatches,
  authReply,
} from "@/lib/auth/http";
import { authConfig } from "@/lib/auth/config";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const s = await loadSession();
    if (!s?.data.tenantId) return authReply(401, "Authentication required");
    const form = await boundedForm(request);
    if (!csrfMatches(s.data.csrf, form.get("csrf")))
      return authReply(403, "Request rejected");
    if ([...form.keys()].some((k) => !["csrf", "companyName"].includes(k)))
      return authReply(400, "Unexpected field");
    const r = await platformFetch(s.data, "/v1/tenants/" + s.data.tenantId, {
      method: "PATCH",
      body: JSON.stringify({ companyName: form.get("companyName") }),
    });
    if (!r.ok) return authReply(r.status, "Company update unavailable");
    return NextResponse.redirect(
      new URL(
        (s.data.locale === "ar" ? "/ar" : "") + "/dashboard",
        authConfig().origin,
      ),
      303,
    );
  } catch (error) {
    return authFailure(error);
  }
}
