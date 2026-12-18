import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "myrlink_locale", value: "en", url: "http://localhost:3000" },
    { name: "myrlink_theme", value: "light", url: "http://localhost:3000" },
  ]);
});

for (const width of [360, 768, 1100]) {
  test(`sidebar fits ${width}px, traps focus and closes with Escape`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open navigation menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog", {
      name: "Navigation menu",
      exact: true,
    });
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect
      .poll(async () => {
        const box = await dialog.boundingBox();
        return Math.round(box!.x + box!.width);
      })
      .toBeLessThanOrEqual(width);
    const bounds = await dialog.boundingBox();
    expect(bounds!.height).toBeCloseTo(800, 1);
    if (width < 768) {
      expect(bounds!.x).toBe(0);
      await expect
        .poll(async () => (await dialog.boundingBox())!.y)
        .toBeCloseTo(0, 1);
      expect(bounds!.width).toBe(width);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.keyboard.press("Shift+Tab");
    await expect(
      dialog.getByRole("link", { name: "Discuss your project" }),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      dialog.getByRole("button", { name: "Close navigation menu" }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.locator("html")).not.toHaveClass(/navigation-open/);
  });
}

test("all desktop dropdown destinations are present in the mobile sidebar", async ({
  page,
}) => {
  await page.goto("/");
  const destinations = await page
    .locator(".enterprise-mega a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Open navigation menu").click();
  const mobile = page.getByRole("navigation", { name: "Mobile navigation" });
  const mobileLinks = await mobile
    .locator("details a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  for (const destination of destinations)
    expect(mobileLinks).toContain(destination);
  await expect(mobile.getByText("About us", { exact: true })).toHaveCount(1);
  await mobile
    .locator("summary")
    .filter({ hasText: "Cloud Communication" })
    .click();
  await mobile.getByRole("link", { name: "Features & capabilities" }).click();
  await expect(page).toHaveURL(/ip-pbx#features$/);
  await expect(page.locator(".mobile-sidebar")).toBeHidden();
  await page
    .locator("footer")
    .getByRole("link", { name: "Our approach" })
    .click();
  await expect(page).toHaveURL(/about#our-approach$/);
});

test("backdrop, close button and desktop resize dismiss the sidebar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 844 });
  await page.goto("/");
  const trigger = page.getByLabel("Open navigation menu");
  const panel = page.locator(".mobile-sidebar");
  await trigger.click();
  await page.mouse.click(5, 30);
  await expect(panel).toBeHidden();
  await trigger.click();
  await page.getByLabel("Close navigation menu").click();
  await expect(panel).toBeHidden();
  await trigger.click();
  await page.setViewportSize({ width: 1440, height: 800 });
  await expect(panel).toBeHidden();
  await expect(page.locator(".enterprise-desktop-nav")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

for (const locale of ["en", "ar"]) {
  test(`open ${locale} sidebar accessibility and section links`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(locale === "ar" ? "/ar" : "/");
    await page.locator(".mobile-menu-toggle").click();
    const panel = page.locator(".mobile-sidebar");
    await panel.locator("summary").first().click();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
    const links = await panel
      .locator("details a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    for (const href of new Set(links)) {
      const url = new URL(href, "http://localhost:3000");
      if (!url.hash) continue;
      await page.goto(url.pathname);
      await expect(page.locator(url.hash)).toHaveCount(1);
    }
  });
}
