import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("@/lib/rateLimit", () => ({
  rateLimit: vi.fn(),
  trustedClientIp: () => "local-development",
}));
import { rateLimit } from "@/lib/rateLimit";
import { POST } from "@/app/api/contact/route";
const fields = {
  name: "Test Person",
  email: "test@example.com",
  phone: "",
  product: "general",
  message: "A local regression test.",
  website: "",
  turnstileToken: "local-token",
  consent: true,
};
const request = (data: unknown = fields, origin = "http://localhost:3000") =>
  new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify(data),
  });
beforeEach(() => {
  for (const key of [
    "RESEND_API_KEY",
    "CONTACT_FROM_EMAIL",
    "CONTACT_TO_EMAIL",
    "TURNSTILE_SECRET_KEY",
    "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
    "UPSTASH_REDIS_REST_URL",
    "UPSTASH_REDIS_REST_TOKEN",
  ])
    vi.stubEnv(key, "local-test-only");
  vi.stubEnv("RATE_LIMIT_HASH_SECRET", "a".repeat(32));
  vi.mocked(rateLimit).mockResolvedValue({ allowed: true, retryAfter: 1 });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it("denies cross-origin requests before provider calls", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  expect((await POST(request(fields, "https://evil.example"))).status).toBe(
    403,
  );
  expect(fetcher).not.toHaveBeenCalled();
  expect(rateLimit).not.toHaveBeenCalled();
});
it("returns 429 with Retry-After when IP limit is exceeded", async () => {
  vi.mocked(rateLimit).mockResolvedValue({ allowed: false, retryAfter: 120 });
  const response = await POST(request());
  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("120");
  expect(rateLimit).toHaveBeenCalledTimes(1);
});
it("returns 429 when email limit is exceeded", async () => {
  vi.mocked(rateLimit)
    .mockResolvedValueOnce({ allowed: true, retryAfter: 1 })
    .mockResolvedValueOnce({ allowed: false, retryAfter: 300 });
  expect((await POST(request())).status).toBe(429);
});
it("rejects unknown fields and oversized payloads", async () => {
  expect((await POST(request({ ...fields, role: "admin" }))).status).toBe(400);
  expect(
    (await POST(request({ ...fields, message: "x".repeat(13000) }))).status,
  ).toBe(413);
});
it("drops a honeypot without sending email", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  expect(
    (await POST(request({ ...fields, website: "spam.example" }))).status,
  ).toBe(200);
  expect(fetcher).not.toHaveBeenCalled();
});
it("sends user content only as plain text after valid bot verification", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        success: true,
        hostname: "localhost",
        action: "contact",
      }),
    )
    .mockResolvedValueOnce(Response.json({ id: "local-test-id" }));
  vi.stubGlobal("fetch", fetcher);
  expect(
    (await POST(request({ ...fields, message: "<script>alert(1)</script>" })))
      .status,
  ).toBe(200);
  const email = JSON.parse(fetcher.mock.calls[1][1].body);
  expect(email.html).toBeUndefined();
  expect(email.text).toContain("<script>alert(1)</script>");
  expect(email.subject).toBe("Website enquiry: general");
});
it("rejects bot tokens from another host or action", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      Response.json({
        success: true,
        hostname: "evil.example",
        action: "contact",
      }),
    ),
  );
  expect((await POST(request())).status).toBe(400);
});
it("fails closed when required providers are missing", async () => {
  vi.stubEnv("RESEND_API_KEY", "");
  expect((await POST(request())).status).toBe(503);
});
