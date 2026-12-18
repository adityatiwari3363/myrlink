import "server-only";
import { timingSafeEqual } from "node:crypto";
import { authConfig } from "./config";
export class AuthRequestError extends Error {
  constructor(public status: number) {
    super("Request rejected");
  }
}
export function sameOrigin(request: Request) {
  const origin = authConfig().origin;
  if (
    request.headers.get("origin") !== origin ||
    new URL(request.url).origin !== origin ||
    request.headers.get("host") !== new URL(origin).host ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    throw new AuthRequestError(403);
}
export function csrfMatches(expected: string, actual: unknown) {
  return (
    typeof actual === "string" &&
    Buffer.byteLength(actual) === Buffer.byteLength(expected) &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(actual))
  );
}
export const authReply = (status: number, message: string) =>
  Response.json(
    { message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(status === 429 ? { "Retry-After": "600" } : {}),
      },
    },
  );
export const authFailure = (error: unknown) =>
  authReply(
    error instanceof AuthRequestError ? error.status : 503,
    error instanceof AuthRequestError
      ? "Request rejected"
      : "Service temporarily unavailable",
  );
export async function boundedForm(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0] !==
    "application/x-www-form-urlencoded"
  )
    throw new AuthRequestError(415);
  const length = request.headers.get("content-length");
  if (length && (!/^\d{1,8}$/.test(length) || Number(length) > 8192))
    throw new AuthRequestError(413);
  const reader = request.body?.getReader();
  if (!reader) throw new AuthRequestError(400);
  let text = "";
  let count = 0;
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    void reader.cancel().catch(() => {});
  }, 5000);
  const decoder = new TextDecoder();
  try {
    while (true) {
      const result = await reader.read();
      if (result.done) break;
      count += result.value.byteLength;
      if (count > 8192) throw new AuthRequestError(413);
      text += decoder.decode(result.value, { stream: true });
    }
    if (timedOut) throw new AuthRequestError(408);
    text += decoder.decode();
  } finally {
    clearTimeout(timer);
    await reader.cancel().catch(() => {});
  }
  return new URLSearchParams(text);
}
