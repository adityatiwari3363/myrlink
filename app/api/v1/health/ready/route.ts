import { authConfig } from "@/lib/auth/config";
import { storeReady } from "@/lib/auth/store";
import { identityProvider } from "@/lib/auth/oidc";
export async function GET() {
  try {
    await Promise.all([storeReady(), identityProvider()]);
    const response = await fetch(authConfig().api + "/v1/health/ready", {
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
      redirect: "error",
    });
    if (!response.ok) throw Error("Not ready");
    return Response.json(
      { status: "ready" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { status: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
