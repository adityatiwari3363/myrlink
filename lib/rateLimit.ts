import { createHmac } from "node:crypto";
import { isIP } from "node:net";
export function trustedClientIp(request: Request): string {
  if (process.env.TRUSTED_PROXY === "vercel" && process.env.VERCEL === "1") {
    const ip = request.headers.get("x-vercel-forwarded-for")?.trim();
    if (ip && isIP(ip)) return ip;
    throw new Error("Trusted client address unavailable");
  }
  // Local requests share a bucket; arbitrary forwarded headers never create new identities.
  if (process.env.SITE_ENV !== "production") return "local-development";
  throw new Error("Configure a supported trusted proxy");
}
const script =
  "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; local ttl=redis.call('TTL',KEYS[1]); return {n,ttl}";
export async function rateLimit(
  identity: string,
  scope: "ip" | "email",
  limit: number,
  seconds: number,
): Promise<{ allowed: boolean; retryAfter: number }> {
  const secret = process.env.RATE_LIMIT_HASH_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("Rate-limit configuration unavailable");
  const digest = createHmac("sha256", secret)
    .update(identity.toLowerCase())
    .digest("hex");
  const url = new URL(process.env.UPSTASH_REDIS_REST_URL || "");
  if (
    url.protocol !== "https:" ||
    !url.hostname.endsWith(".upstash.io") ||
    url.port ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error("Invalid rate-limit endpoint");
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      "EVAL",
      script,
      1,
      `contact:${scope}:${digest}`,
      seconds,
    ]),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) throw new Error("Rate-limit provider unavailable");
  const data: unknown = await response.json();
  if (
    !data ||
    typeof data !== "object" ||
    !("result" in data) ||
    !Array.isArray(data.result) ||
    data.result.length !== 2 ||
    !data.result.every((n) => typeof n === "number" && Number.isFinite(n))
  )
    throw new Error("Invalid rate-limit response");
  const [count, ttl] = data.result as number[];
  return { allowed: count <= limit, retryAfter: Math.max(1, ttl) };
}
