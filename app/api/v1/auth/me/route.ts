import { loadSession, platformFetch } from "@/lib/auth/session";
import { authReply } from "@/lib/auth/http";
export async function GET() {
  try {
    const s = await loadSession();
    if (!s) return authReply(401, "Authentication required");
    const r = await platformFetch(s.data, "/v1/auth/me");
    return Response.json(await r.json(), {
      status: r.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return authReply(503, "Service temporarily unavailable");
  }
}
