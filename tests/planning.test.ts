import { describe, expect, it } from "vitest";
import { estimateStorage, briefFromPlan } from "@/lib/planning";
describe("storage estimates", () => {
  it("converts 1 Mbps continuous recording to decimal GB and TB", () => {
    expect(
      estimateStorage({ cameras: 1, days: 1, bitrate: 1, hours: 24 }),
    ).toEqual({ dailyGb: 10.8, totalTb: 0.0108 });
  });
  it("scales camera count, retention and daily recording hours", () => {
    const plan = estimateStorage({
      cameras: 4,
      days: 7,
      bitrate: 4,
      hours: 24,
    });
    expect(plan?.totalTb).toBeCloseTo(1.2096);
    expect(
      estimateStorage({ cameras: 4, days: 7, bitrate: 4, hours: 12 })?.totalTb,
    ).toBeCloseTo(0.6048);
  });
  it("rejects negative, excessive, fractional counts and non-finite inputs", () => {
    const valid = { cameras: 8, days: 30, bitrate: 4, hours: 24 };
    for (const bad of [
      { cameras: 0 },
      { cameras: 129 },
      { cameras: 1.5 },
      { days: -1 },
      { days: 91 },
      { bitrate: Infinity },
      { bitrate: NaN },
      { bitrate: 0 },
      { hours: 25 },
      { hours: 0 },
    ])
      expect(estimateStorage({ ...valid, ...bad })).toBeNull();
  });
});
describe("allowlisted planning briefs", () => {
  it("generates editable text only for known options and product", () => {
    expect(
      briefFromPlan("mobile.reporting.ongoing", "custom-software"),
    ).toContain("Mobile application");
    expect(
      briefFromPlan("mobile.reporting.ongoing", "custom-software", "ar"),
    ).toContain("تطبيق جوال");
    expect(briefFromPlan("mobile.reporting.ongoing", "ip-pbx")).toBe("");
  });
  it("never echoes untrusted query strings or protected keys", () => {
    for (const value of [
      "<script>alert(1)</script>",
      "__proto__.constructor.ongoing",
      "web.reporting.admin",
      "x".repeat(81),
      {},
      ["web", "reporting", "phased"],
    ])
      expect(briefFromPlan(value, "custom-software")).toBe("");
  });
  it("validates storage plans before producing an enquiry", () => {
    expect(briefFromPlan("storage.8.30.4.24", "ip-cctv")).toContain("10.37 TB");
    expect(briefFromPlan("storage.-1.30.4.24", "ip-cctv")).toBe("");
    expect(briefFromPlan("storage.8.30.Infinity.24", "ip-cctv")).toBe("");
  });
});
