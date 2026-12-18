import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "myrlink_locale", value: "en", url: "http://localhost:3000" },
    { name: "myrlink_theme", value: "light", url: "http://localhost:3000" },
  ]);
});
test("desktop identity, account access and solutions mega menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Connect Without Boundaries.");
  await expect(
    page.locator(".header-inner>.brand .myrlink-wordmark"),
  ).toContainText("MYRLINK");
  await expect(
    page.locator("header").getByRole("link", { name: "Login", exact: true }),
  ).toHaveAttribute("href", "/login");
  await expect(
    page
      .locator("header")
      .getByRole("link", { name: "Get started", exact: true }),
  ).toHaveAttribute("href", "/register");
  await page.locator(".solutions-disclosure summary").click();
  await expect(page.locator(".enterprise-mega")).toBeVisible();
  await expect(page.locator(".mega-product")).toHaveCount(4);
  await page.keyboard.press("Escape");
  await expect(page.locator(".enterprise-mega")).toBeHidden();
});
for (const width of [360, 390, 768, 1024])
  test(`enterprise mobile navigation ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const toggle = page.getByRole("button", { name: "Open navigation menu" });
    await toggle.click();
    const dialog = page.getByRole("dialog", {
      name: "Navigation menu",
      exact: true,
    });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "Login", exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "Register your company", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Shift+Tab");
    await expect(
      dialog.getByRole("link", { name: "Discuss your project" }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();
  });
test("global search supports Ctrl K, results, keyboard navigation and Escape", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search website" }).click();
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", {
    name: "What can we help you find?",
  });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole("combobox");
  await expect(input).toBeFocused();
  await input.fill("call routing");
  await expect(dialog.getByRole("option").first()).toBeVisible();
  await expect(dialog.locator("mark").first()).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(input).toHaveAttribute(
    "aria-activedescendant",
    "search-result-0",
  );
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/ip-pbx#features/);
  await page.keyboard.press("Control+k");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog", { name: "What can we help you find?" }),
  ).toBeHidden();
});
test("Arabic search and empty/error states", async ({ page, context }) => {
  await context.addCookies([
    { name: "myrlink_locale", value: "ar", url: "http://localhost:3000" },
    { name: "myrlink_theme", value: "dark", url: "http://localhost:3000" },
  ]);
  await page.goto("/ar");
  await page.getByRole("button", { name: "البحث في الموقع" }).click();
  const input = page.getByRole("combobox");
  await input.fill("الفوترة");
  await expect(page.getByRole("option").first()).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await input.fill("zzzzunknownzzzz");
  await expect(page.getByRole("status")).toContainText("لا توجد نتائج");
  await page.route("**/api/v1/search/public?**", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: '{"message":"Unavailable"}',
    }),
  );
  await input.fill("كاميرا");
  await expect(
    page.getByRole("button", { name: "أعد المحاولة" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
});
for (const locale of ["en", "ar"] as const)
  for (const theme of ["light", "dark"] as const)
    test(`auth, homepage and search accessibility ${locale}/${theme}`, async ({
      page,
      context,
    }) => {
      await context.addCookies([
        { name: "myrlink_locale", value: locale, url: "http://localhost:3000" },
        { name: "myrlink_theme", value: theme, url: "http://localhost:3000" },
      ]);
      await page.setViewportSize({ width: 390, height: 900 });
      for (const path of ["/", "/login", "/register"]) {
        await page.goto(
          (locale === "ar" ? "/ar" : "") + (path === "/" ? "" : path),
        );
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        await expect(page.locator("h1")).toHaveCount(1);
        const scan = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(scan.violations).toEqual([]);
      }
    });
