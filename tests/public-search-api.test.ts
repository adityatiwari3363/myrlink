import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/store", () => ({ authLimit: vi.fn() }));
import { authLimit } from "@/lib/auth/store";
import { GET } from "@/app/api/v1/search/public/route";
const request = (query: string) =>
  new Request("http://localhost:3000/api/v1/search/public?" + query);
beforeEach(() => {
  vi.stubEnv("SITE_ENV", "development");
  vi.mocked(authLimit).mockReset().mockResolvedValue(true);
});
afterEach(() => vi.unstubAllEnvs());
describe("public search boundary", () => {
  it("returns only public results and no-store", async () => {
    const r = await GET(request("q=call+routing&locale=en"));
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect((await r.json()).results.length).toBeGreaterThan(0);
  });
  it("rejects long, duplicated, unknown and invalid query fields", async () => {
    for (const q of [
      "q=x",
      "q=" + "a".repeat(161),
      "q=call&locale=fr",
      "q=call&tenantId=anything",
      "q=call&q=camera",
    ])
      expect((await GET(request(q))).status).toBe(400);
  });
  it("enforces the distributed limit and fail-closed errors", async () => {
    vi.mocked(authLimit).mockResolvedValueOnce(false);
    const limited = await GET(request("q=call"));
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("60");
    vi.mocked(authLimit).mockRejectedValueOnce(Error("private diagnostic"));
    const r = await GET(request("q=call"));
    expect(r.status).toBe(503);
    expect(await r.text()).not.toContain("private diagnostic");
  });
});
