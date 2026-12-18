import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "myrlink_locale", value: "en", url: "http://localhost:3000" },
    { name: "myrlink_theme", value: "light", url: "http://localhost:3000" },
  ]);
});

test("deployment diagrams explain distinct outage behaviour and restore independently", async ({
  page,
}) => {
  await page.goto("/ip-pbx");
  const guide = page.locator("#deployment");
  await expect(guide.locator(".deployment-detail")).toHaveCount(3);
  for (const mode of ["premise", "cloud", "hybrid"]) {
    const card = guide.locator(`#deployment-${mode}`);
    await expect(card.locator(".signal-endpoint")).toHaveCount(3);
    await card
      .getByRole("button", { name: "Simulate office internet outage" })
      .click();
    await expect(card.locator(".deployment-simulation")).toHaveClass(
      /connection-offline/,
    );
  }
  await expect(
    guide.locator("#deployment-premise [role=status]"),
  ).toContainText("keep calling locally");
  await expect(guide.locator("#deployment-cloud [role=status]")).toContainText(
    "lose their route",
  );
  await expect(guide.locator("#deployment-hybrid [role=status]")).toContainText(
    "does not mean automatic failover",
  );
  const local = guide.locator("#deployment-premise");
  await local.getByRole("button", { name: "Restore office internet" }).click();
  await expect(local.locator("[role=status]")).toContainText(
    "Connection available",
  );
  await expect(
    guide.locator("#deployment-cloud .deployment-simulation"),
  ).toHaveClass(/connection-offline/);
  await local.getByRole("button", { name: "Pause signal motion" }).focus();
  await page.keyboard.press("Enter");
  await expect(local.locator(".signal-wire i").first()).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  await local.getByRole("button", { name: "Resume signal motion" }).click();
  await expect(local.locator(".signal-wire i").first()).toHaveCSS(
    "animation-play-state",
    "running",
  );
});

for (const locale of ["en", "ar"]) {
  test(`deployment diagrams fit mobile and support reduced motion: ${locale}`, async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: "myrlink_theme", value: "dark", url: "http://localhost:3000" },
    ]);
    await page.setViewportSize({ width: 360, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(locale === "ar" ? "/ar/ip-pbx" : "/ip-pbx");
    const guide = page.locator("#deployment");
    await expect(guide).toBeVisible();
    await expect(guide.locator(".signal-wire i").first()).toHaveCSS(
      "animation-name",
      "none",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const violations = await new AxeBuilder({ page })
      .include("#deployment")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(violations.violations).toEqual([]);
    if (locale === "ar") {
      await guide
        .getByRole("button", { name: "محاكاة انقطاع إنترنت المكتب" })
        .nth(1)
        .click();
      await expect(
        guide.locator("#deployment-cloud [role=status]"),
      ).toContainText("تفقد هواتف المكتب");
    }
  });
}
