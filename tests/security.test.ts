import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { contactSchema } from "@/lib/validation";
import { MAX_BODY_BYTES, readBoundedJson, verifyOrigin } from "@/lib/security";
import { safeInvoicingUrl } from "@/lib/redirects";
import { serializeJsonLd } from "@/lib/schema";
import { rateLimit, trustedClientIp } from "@/lib/rateLimit";
const valid = {
  name: "Test Person",
  email: "test@example.com",
  phone: "+91 1234567890",
  product: "ip-pbx",
  message: "A local test enquiry only.",
  website: "",
  turnstileToken: "test-token",
  consent: true,
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("strict enquiry schema", () => {
  it("accepts valid data", () =>
    expect(contactSchema.safeParse(valid).success).toBe(true));
  it("rejects mass assignment and protected properties", () => {
    for (const key of ["role", "paid", "__proto__", "constructor"]) {
      const value = JSON.parse(
        JSON.stringify(valid).slice(0, -1) + `,"${key}":"admin"}`,
      );
      expect(contactSchema.safeParse(value).success).toBe(false);
    }
  });
  it("rejects header injection, oversize fields and invalid enums", () => {
    for (const value of [
      { ...valid, name: "Name\r\nBcc:bad@example.com" },
      { ...valid, email: "test@example.com\r\nBcc:x@y.com" },
      { ...valid, message: "x".repeat(4001) },
      { ...valid, phone: "<script>" },
      { ...valid, product: "admin" },
      { ...valid, consent: false },
    ])
      expect(contactSchema.safeParse(value).success).toBe(false);
  });
});
describe("origin and request bounds", () => {
  it("accepts the local origin and rejects wrong or absent origins and hosts", () => {
    expect(() =>
      verifyOrigin(
        new Request("http://localhost:3000/api/contact", {
          headers: { origin: "http://localhost:3000" },
        }),
      ),
    ).not.toThrow();
    for (const headers of [
      { origin: "https://evil.example" },
      { origin: "null" },
      {},
    ] as Record<string, string>[])
      expect(() =>
        verifyOrigin(
          new Request("http://localhost:3000/api/contact", { headers }),
        ),
      ).toThrow();
    expect(() =>
      verifyOrigin(
        new Request("http://evil.example/api/contact", {
          headers: { origin: "http://localhost:3000" },
        }),
      ),
    ).toThrow();
  });
  it("rejects oversized streamed and declared bodies", async () => {
    const headers = { "content-type": "application/json" };
    await expect(
      readBoundedJson(
        new Request("http://localhost", {
          method: "POST",
          headers,
          body: "x".repeat(MAX_BODY_BYTES + 1),
        }),
      ),
    ).rejects.toMatchObject({ status: 413 });
    await expect(
      readBoundedJson(
        new Request("http://localhost", {
          method: "POST",
          headers: { ...headers, "content-length": String(MAX_BODY_BYTES + 1) },
          body: "{}",
        }),
      ),
    ).rejects.toMatchObject({ status: 413 });
  });
  it("rejects malformed JSON and media type", async () => {
    await expect(
      readBoundedJson(
        new Request("http://localhost", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: "{",
        }),
      ),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      readBoundedJson(
        new Request("http://localhost", { method: "POST", body: "{}" }),
      ),
    ).rejects.toMatchObject({ status: 415 });
  });
});
describe("safe rendering and redirects", () => {
  it("does not allow script termination in JSON-LD", () => {
    const value = "</script><script>alert(1)</script>";
    const text = serializeJsonLd({ "@type": "Thing", name: value });
    expect(text).not.toContain("<");
    expect(JSON.parse(text).name).toBe(value);
  });
  it("permits only exact HTTPS allowlisted destinations", () => {
    expect(
      safeInvoicingUrl(
        "https://billing.example.com/start?next=https://evil.example",
        "billing.example.com",
      ),
    ).toBe(
      "https://billing.example.com/start?utm_source=myrlink&utm_medium=website",
    );
    for (const url of [
      "http://billing.example.com",
      "https://billing.example.com.evil.example",
      "https://user:pass@billing.example.com",
      "javascript:alert(1)",
      "https://billing.example.com:8443",
      "//billing.example.com",
    ])
      expect(safeInvoicingUrl(url, "billing.example.com")).toBeNull();
    expect(safeInvoicingUrl("https://billing.example.com", "")).toBeNull();
  });
});
describe("distributed limits", () => {
  beforeEach(() => {
    vi.stubEnv("RATE_LIMIT_HASH_SECRET", "a".repeat(32));
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://test.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "local-test");
  });
  it("applies provider count and TTL and hashes identifiers", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(Response.json({ result: [6, 590] }));
    vi.stubGlobal("fetch", fetcher);
    expect(await rateLimit("person@example.com", "email", 5, 600)).toEqual({
      allowed: false,
      retryAfter: 590,
    });
    expect(fetcher.mock.calls[0][1].body).not.toContain("person@example.com");
    expect(fetcher.mock.calls[0][1].body).toContain("EVAL");
  });
  it("fails closed for unavailable or malformed provider", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ error: "unavailable" })),
    );
    await expect(rateLimit("x", "ip", 5, 600)).rejects.toThrow();
  });
  it("never trusts arbitrary forwarding headers", () => {
    expect(
      trustedClientIp(
        new Request("http://localhost", {
          headers: { "x-forwarded-for": "1.2.3.4" },
        }),
      ),
    ).toBe("local-development");
    vi.stubEnv("SITE_ENV", "production");
    expect(() =>
      trustedClientIp(
        new Request("https://example.com", {
          headers: { "x-forwarded-for": "1.2.3.4" },
        }),
      ),
    ).toThrow();
  });
});
