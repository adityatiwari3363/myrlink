import { siteConfig } from "./siteConfig";
export const MAX_BODY_BYTES = 12_288;
export class RequestError extends Error {
  constructor(public status: number) {
    super("Request rejected");
  }
}
export function verifyOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expected = siteConfig.production
    ? siteConfig.url
    : "http://localhost:3000";
  if (
    !origin ||
    origin !== expected ||
    new URL(request.url).host !== new URL(expected).host ||
    (request.headers.has("host") &&
      request.headers.get("host") !== new URL(expected).host)
  )
    throw new RequestError(403);
  if (request.headers.get("sec-fetch-site") === "cross-site")
    throw new RequestError(403);
}
export async function readBoundedJson(request: Request): Promise<unknown> {
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  )
    throw new RequestError(415);
  const length = request.headers.get("content-length");
  if (length && (!/^\d{1,10}$/.test(length) || Number(length) > MAX_BODY_BYTES))
    throw new RequestError(413);
  if (!request.body) throw new RequestError(400);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    void reader.cancel().catch(() => {});
  }, 5000);
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RequestError(413);
      }
      chunks.push(value);
    }
    if (timedOut) throw new RequestError(408);
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    try {
      return JSON.parse(
        new TextDecoder("utf-8", { fatal: true }).decode(bytes),
      );
    } catch {
      throw new RequestError(400);
    }
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}
export function integrationConfigReady() {
  return Boolean(
    process.env.RESEND_API_KEY &&
    process.env.CONTACT_FROM_EMAIL &&
    process.env.CONTACT_TO_EMAIL &&
    process.env.TURNSTILE_SECRET_KEY &&
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN &&
    process.env.RATE_LIMIT_HASH_SECRET &&
    process.env.RATE_LIMIT_HASH_SECRET.length >= 32 &&
    (!siteConfig.production || process.env.TRUSTED_PROXY === "vercel"),
  );
}
