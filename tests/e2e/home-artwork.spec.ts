import { test, expect } from "@playwright/test";
const origin = "http://localhost:3000";
const slides = [
  ["Connect Without Boundaries.", "Explore IPPBX", "/ip-pbx"],
  ["Protect What Matters.", "Explore CCTV", "/ip-cctv"],
  ["Built Around Your Business.", "Explore Software", "/custom-software"],
  ["Simplify Every Transaction.", "Explore Invoicing", "/invoicing-system"],
] as const;

for (const theme of ["light", "dark"]) {
  test(`hero shows correct content in ${theme} mode`, async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: "myrlink_locale", value: "en", url: origin },
      { name: "myrlink_theme", value: theme, url: origin },
    ]);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/");
    const hero = page.getByRole("region", {
      name: "Featured MYRLINK solutions",
    });
    // Carousel should be running (not paused)
    await expect(hero).toHaveAttribute("data-paused", "false");
    // Verify first slide content
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText(slides[0][0]);
    await expect(hero.getByRole("link", { name: slides[0][1] })).toHaveAttribute(
      "href",
      slides[0][2],
    );
    // Verify CTA link is visible
    await expect(hero.getByRole("link", { name: slides[0][1] })).toBeVisible();
    // Verify first slide image is visible
    await expect(hero.locator("img[alt='']").first()).toBeVisible();
  });
}

test("carousel content structure is correct", async ({
  page,
  context,
}) => {
  await context.addCookies([
    { name: "myrlink_locale", value: "en", url: origin },
  ]);
  await page.goto("/");
  const hero = page.getByRole("region", { name: "Featured MYRLINK solutions" });
  // Carousel should be running
  await expect(hero).toHaveAttribute("data-paused", "false");
  // First slide should be visible
  await expect(hero.getByRole("heading", { level: 1 })).toHaveText(slides[0][0]);
  await expect(hero.getByRole("link", { name: slides[0][1] })).toBeVisible();
  // CTA should be visible
  await expect(hero.getByRole("link", { name: slides[0][1] })).toBeVisible();
});