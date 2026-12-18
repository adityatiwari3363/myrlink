import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { authConfig } from "@/lib/auth/config";
import { sameOrigin, csrfMatches, boundedForm } from "@/lib/auth/http";
beforeEach(() => {
  vi.stubEnv("SITE_ENV", "development");
  vi.stubEnv("AUTH_ORIGIN", "http://localhost:3100");
  vi.stubEnv("OIDC_ISSUER", "http://localhost:8080/realms/gulf-support");
  vi.stubEnv("PLATFORM_API_URL", "http://127.0.0.1:4100");
  vi.stubEnv("OIDC_CLIENT_SECRET", "unit-test-only");
  vi.stubEnv("AUTH_SESSION_KEY", "1".repeat(64));
});
afterEach(() => vi.unstubAllEnvs());
describe("account boundary configuration", () => {
  it("rejects non-loopback plaintext identity services", () => {
    vi.stubEnv("OIDC_ISSUER", "http://identity.example.test/realms/test");
    expect(() => authConfig()).toThrow();
  });
  it("requires HTTPS in production", () => {
    vi.stubEnv("SITE_ENV", "production");
    expect(() => authConfig()).toThrow();
    vi.stubEnv("AUTH_ORIGIN", "https://app.example.test");
    vi.stubEnv("OIDC_ISSUER", "https://identity.example.test/realms/test");
    vi.stubEnv("PLATFORM_API_URL", "https://api.internal.example.test");
    expect(authConfig().secure).toBe(true);
  });
  it("rejects issuer credentials and query strings", () => {
    for (const url of [
      "https://user:pass@identity.example.test/realms/test",
      "https://identity.example.test/realms/test?next=x",
    ]) {
      vi.stubEnv("OIDC_ISSUER", url);
      expect(() => authConfig()).toThrow();
    }
  });
});
describe("authenticated form boundaries", () => {
  const request = (origin = "http://localhost:3100", host = "localhost:3100") =>
    new Request("http://localhost:3100/api/v1/company", {
      headers: { origin, host },
    });
  it("rejects cross-site and spoofed-host mutations", () => {
    expect(() => sameOrigin(request())).not.toThrow();
    expect(() => sameOrigin(request("https://evil.example"))).toThrowError(
      expect.objectContaining({ status: 403 }),
    );
    expect(() =>
      sameOrigin(request("http://localhost:3100", "evil.example")),
    ).toThrow();
  });
  it("rejects missing, altered and multibyte CSRF values without throwing", () => {
    const token = "a".repeat(43);
    expect(csrfMatches(token, token)).toBe(true);
    for (const value of [null, undefined, "b".repeat(43), "é".repeat(43)])
      expect(csrfMatches(token, value)).toBe(false);
  });
  it("bounds form bodies and rejects unsupported content types", async () => {
    const req = (body: string, type = "application/x-www-form-urlencoded") =>
      new Request("http://localhost:3100", {
        method: "POST",
        headers: { "content-type": type },
        body,
      });
    expect((await boundedForm(req("name=Example"))).get("name")).toBe(
      "Example",
    );
    await expect(boundedForm(req("x".repeat(8193)))).rejects.toMatchObject({
      status: 413,
    });
    await expect(
      boundedForm(req("{}", "application/json")),
    ).rejects.toMatchObject({ status: 415 });
  });
});
