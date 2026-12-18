import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "myrlink_locale", value: "en", url: "http://localhost:3000" },
    { name: "myrlink_theme", value: "light", url: "http://localhost:3000" },
  ]);
});
test("MYRLINK vector identity stays readable across themes", async ({
  page,
}) => {
  await page.goto("/");
  const logo = page.locator(".header-inner>.brand .myrlink-wordmark");
  await expect(logo).toContainText("MYRLINK");
  const light = await logo.evaluate((el) => getComputedStyle(el).color);
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await logo.evaluate((el) => getComputedStyle(el).color)).not.toBe(
    light,
  );
  await expect(page.locator(".site-footer")).toContainText("MYRLINK");
});

test("first visit lets the visitor choose Saudi Arabic and switches the document direction", async ({
  page,
  context,
}) => {
  await context.clearCookies();
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Choose your language" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("link", { name: /العربية/ }).click();
  await expect(page).toHaveURL("http://localhost:3000/ar");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar-SA");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("h1")).toContainText("تواصل بلا حدود");
  expect(
    (await context.cookies()).find((c) => c.name === "myrlink_locale")?.value,
  ).toBe("ar");
  await page.reload();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("dark mode persists between product pages and reloads", async ({
  page,
}) => {
  await page.goto("/ip-pbx");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page
    .locator(".site-footer")
    .getByRole("link", { name: "IP surveillance", exact: true })
    .click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
for (const path of [
  "/ar",
  "/ar/ip-pbx",
  "/ar/ip-cctv",
  "/ar/custom-software",
  "/ar/invoicing-system",
  "/ar/contact",
  "/ar/about",
  "/ar/privacy-policy",
  "/ar/terms",
  "/ar/cookie-policy",
  "/ar/thank-you",
])
  test(`Arabic page is server rendered: ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText(/[؀-ۿ]/);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      `https://example.com${path}`,
    );
    await expect(page.locator('link[hreflang="ar-SA"]')).toHaveCount(1);
  });
test("language switch preserves the selected product page", async ({
  page,
}) => {
  await page.goto("/ip-cctv");
  await page.getByLabel("Choose language").click();
  await page
    .locator(".language-options")
    .getByRole("link", { name: /العربية/ })
    .click();
  await expect(page).toHaveURL("http://localhost:3000/ar/ip-cctv");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar-SA");
  await expect(page.locator("h1")).toContainText("رؤية أوضح");
});
for (const locale of ["en", "ar"])
  test(`product video plays with ${locale} captions`, async ({ page }) => {
    await page.goto(locale === "ar" ? "/ar/ip-pbx" : "/ip-pbx");
    await page
      .getByRole("button", {
        name: locale === "ar" ? "شغّل الفيديو التوضيحي" : "Play concept video",
      })
      .click();
    const video = page.locator("video");
    await expect(video).toBeVisible();
    await expect
      .poll(() => video.evaluate((el) => (el as HTMLVideoElement).readyState))
      .toBeGreaterThan(0);
    expect(
      await video.evaluate((el) => (el as HTMLVideoElement).duration),
    ).toBeGreaterThan(24);
    await expect(video.locator("source")).toHaveAttribute(
      "src",
      locale === "ar"
        ? "/media/ip-pbx-workflow-ar-demo.webm"
        : "/media/ip-pbx-workflow-demo.webm",
    );
    await expect
      .poll(() => video.evaluate((el) => (el as HTMLVideoElement).currentTime))
      .toBeGreaterThan(0.2);
    expect(await video.evaluate((el) => (el as HTMLVideoElement).paused)).toBe(
      false,
    );
    await expect(video.locator("track")).toHaveAttribute(
      "srclang",
      locale === "ar" ? "ar-SA" : "en",
    );
  });
for (const slug of ["ip-pbx", "ip-cctv", "custom-software", "invoicing-system"])
  test(`hero starts real playback with pause and replay: ${slug}`, async ({
    page,
  }) => {
    await page.goto("/" + slug);
    await expect(page.locator("video")).toBeHidden();
    await page
      .getByRole("link", { name: "Watch demonstration", exact: true })
      .click();
    const video = page.locator("video");
    await expect(video).toBeVisible();
    await expect
      .poll(() => video.evaluate((el) => (el as HTMLVideoElement).currentTime))
      .toBeGreaterThan(0.2);
    await page
      .getByRole("button", { name: "Pause demonstration", exact: true })
      .click();
    expect(await video.evaluate((el) => (el as HTMLVideoElement).paused)).toBe(
      true,
    );
    await video.evaluate((el) => {
      (el as HTMLVideoElement).currentTime = 3;
    });
    await page
      .getByRole("button", { name: "Replay from start", exact: true })
      .click();
    await expect
      .poll(() => video.evaluate((el) => (el as HTMLVideoElement).currentTime))
      .toBeLessThan(2);
    await expect
      .poll(() => video.evaluate((el) => (el as HTMLVideoElement).paused))
      .toBe(false);
  });
test.describe("touch demo playback", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  test("Arabic hero starts the video from a tap", async ({ page }) => {
    await page.goto("/ar/ip-cctv");
    await page.getByRole("link", { name: "شاهد العرض", exact: true }).tap();
    const video = page.locator("video");
    await expect(video).toBeVisible();
    await expect
      .poll(() => video.evaluate((el) => (el as HTMLVideoElement).currentTime))
      .toBeGreaterThan(0.2);
    await page
      .getByRole("button", { name: "إيقاف العرض مؤقتاً", exact: true })
      .tap();
    expect(await video.evaluate((el) => (el as HTMLVideoElement).paused)).toBe(
      true,
    );
  });
});
test("3D animation can be paused and resumed", async ({ page }) => {
  await page.goto("/ip-pbx");
  await page.getByRole("button", { name: "Pause animations" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
  await page.getByRole("button", { name: "Resume animations" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "running");
});
for (const theme of ["light", "dark"])
  test(`Arabic mobile layout and accessibility in ${theme} mode`, async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: "myrlink_theme", value: theme, url: "http://localhost:3000" },
    ]);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ar/ip-cctv");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/arabic-${theme}.png`,
      fullPage: true,
    });
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  });
test("first-visit language dialog is accessible and keeps keyboard focus inside", async ({
  page,
  context,
}) => {
  await context.clearCookies();
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Choose your language" });
  await expect(dialog).toBeVisible();
  const links = dialog.getByRole("link");
  await expect(links.first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(links.last()).toBeFocused();
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});
test("mobile product menu opens, navigates and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel("Open navigation menu").click();
  const nav = page.getByRole("navigation", { name: "Mobile navigation" });
  await nav
    .locator("summary")
    .filter({ hasText: "CCTV & Surveillance" })
    .click();
  await nav.getByRole("link", { name: "IP surveillance" }).click();
  await expect(page).toHaveURL("http://localhost:3000/ip-cctv");
  await expect(page.locator(".mobile-sidebar")).not.toBeVisible();
});
