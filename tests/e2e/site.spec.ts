import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "myrlink_locale", value: "en", url: "http://localhost:3000" },
    { name: "myrlink_theme", value: "light", url: "http://localhost:3000" },
  ]);
});
const paths = [
  "/",
  "/ip-pbx",
  "/ip-cctv",
  "/custom-software",
  "/invoicing-system",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/cookie-policy",
  "/thank-you",
];
for (const path of paths)
  test(`page metadata, semantics and schema: ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://example.com${path === "/" ? "" : path}`,
    );
    expect(await page.title()).toBeTruthy();
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /.{100,}/,
    );
    for (const text of await page
      .locator('script[type="application/ld+json"]')
      .allTextContents())
      expect(() => JSON.parse(text)).not.toThrow();
    expect(response?.headers()["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(response?.headers()["content-security-policy"]).not.toContain(
      "unsafe-eval",
    );
    expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  });
test("real 404 and static redirect allowlists", async ({ request }) => {
  expect((await request.get("/does-not-exist")).status()).toBe(404);
  const redirect = await request.get("/IP-PBX", { maxRedirects: 0 });
  expect(redirect.status()).toBe(301);
  expect(
    new URL(redirect.headers().location, "http://localhost:3000").href,
  ).toBe("http://localhost:3000/ip-pbx");
  expect(
    (await request.get("/products/ip-pbx", { maxRedirects: 0 })).status(),
  ).toBe(301);
});
test("staging robots and noindex thank-you", async ({ request, page }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Disallow: /",
  );
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/ip-cctv");
  expect(sitemap).not.toContain("/thank-you");
  await page.goto("/thank-you");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});
test("unconfigured enquiry never pretends to send", async ({
  page,
  request,
}) => {
  await page.goto("/contact");
  await expect(
    page.getByRole("button", { name: "Send your enquiry" }),
  ).toBeDisabled();
  expect(
    (
      await request.post("/api/contact", {
        headers: { origin: "https://evil.example" },
        data: {},
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/contact", {
        headers: { origin: "http://localhost:3000" },
        data: {},
      })
    ).status(),
  ).toBe(503);
});
test("invoicing has no unapproved purchase destination", async ({ page }) => {
  await page.goto("/invoicing-system?redirect=https://evil.example");
  await expect(page.getByRole("link", { name: "Buy Now" })).toHaveCount(0);
  for (const link of await page
    .getByRole("link", { name: "Register your interest" })
    .all())
    await expect(link).toHaveAttribute(
      "href",
      "/contact?product=invoicing-system",
    );
});
for (const width of [360, 768, 1280])
  test(`home fits viewport ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/home-${width}.png`,
      fullPage: true,
    });
  });
for (const path of ["/", "/contact", "/ip-pbx"])
  test(`accessibility ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
test("navigation works with client hydration and no page errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator(".enterprise-solution-card").first().click();
  await expect(page).toHaveURL(/ip-pbx$/);
  await expect(page.locator("h1")).toContainText("A better connection");
  expect(errors).toEqual([]);
});

test("social previews are real page-specific PNG images", async ({
  request,
}) => {
  for (const slug of [
    "home",
    "ip-pbx",
    "ip-cctv",
    "custom-software",
    "invoicing-system",
    "about",
    "contact",
    "privacy-policy",
    "terms",
    "cookie-policy",
  ]) {
    const response = await request.get(`/og/${slug}`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
    const bytes = await response.body();
    expect(bytes.readUInt32BE(16)).toBe(1200);
    expect(bytes.readUInt32BE(20)).toBe(630);
  }
});
test("solutions mega menu opens on hover and keeps links selectable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const details = page.locator(".solutions-disclosure"),
    summary = details.locator("summary");
  await summary.hover();
  await expect(details).toHaveAttribute("open", "");
  const product = details.getByRole("link", {
    name: "IP-PBX systems",
    exact: true,
  });
  await product.hover();
  await expect(product).toBeVisible();
  await product.click();
  await expect(page).toHaveURL(/ip-pbx$/);
  await expect(details).not.toHaveAttribute("open", "");
  await expect(
    page
      .locator(".enterprise-desktop-nav")
      .getByRole("link", { name: "About us", exact: true }),
  ).toBeVisible();
});

test("solutions disclosure supports ArrowDown and Escape", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const details = page.locator(".solutions-disclosure"),
    summary = details.locator("summary");
  await summary.focus();
  await summary.press("ArrowDown");
  await expect(details.locator(".mega-product").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(summary).toBeFocused();
  await expect(details).not.toHaveAttribute("open", "");
});

test("all four solution cards open their independent product pages", async ({
  page,
}) => {
  for (const path of [
    "/ip-pbx",
    "/ip-cctv",
    "/custom-software",
    "/invoicing-system",
  ]) {
    await page.goto("/");
    await expect(page.locator(".enterprise-solution-card")).toHaveCount(4);
    await page
      .locator('.enterprise-solution-card[href="' + path + '"]')
      .click();
    await expect(page).toHaveURL("http://localhost:3000" + path);
    await expect(page.locator("h1")).toHaveCount(1);
  }
});
