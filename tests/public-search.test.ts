import { describe, it, expect } from "vitest";
import {
  normalizeSearch,
  publicDocuments,
  searchPublic,
} from "@/lib/publicSearch";
describe("published public search", () => {
  it("finds English capabilities and FAQs", () => {
    expect(
      searchPublic("call routing", "en").some(
        (r) => r.href === "/ip-pbx#features",
      ),
    ).toBe(true);
  });
  it("normalizes Arabic diacritics, alef and tatweel", () => {
    expect(normalizeSearch("إتِّصَـالات")).toBe("اتصالات");
    expect(searchPublic("الفوترة", "ar").length).toBeGreaterThan(0);
  });
  it("only returns fixed public destinations and fields", () => {
    for (const locale of ["en", "ar"] as const)
      for (const r of publicDocuments(locale)) {
        expect(r.href).toMatch(
          /^\/(ar\/)?(ip-pbx|ip-cctv|custom-software|invoicing-system|contact|about)(#(features|faq))?$/,
        );
        expect(Object.keys(r).sort()).toEqual([
          "category",
          "excerpt",
          "href",
          "id",
          "planned",
          "title",
        ]);
      }
  });
  it("bounds output and marks planned invoicing honestly", () => {
    expect(searchPublic("the", "en", 999).length).toBeLessThanOrEqual(20);
    expect(
      publicDocuments("en")
        .filter((r) => r.href.startsWith("/invoicing-system"))
        .every((r) => r.planned),
    ).toBe(true);
  });
  it("cannot retrieve private company, session or SQL-shaped content", () => {
    for (const q of [
      "gulf_session",
      "auth_records",
      "Phase One A Company",
      "' OR 1=1 --",
      "<script>alert(1)</script>",
    ])
      expect(searchPublic(q, "en")).toEqual([]);
  });
});
