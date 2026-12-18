import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  await page.goto(pathToFileURL(resolve("docs/design-proposal.html")).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: "docs/design-reference/proposal-home.png",
    fullPage: true,
  });
  await page.locator('.review [data-view="login"]').click();
  await page.screenshot({
    path: "docs/design-reference/proposal-login.png",
    fullPage: true,
  });
  await page.locator('.review [data-view="register"]').click();
  await page.setViewportSize({ width: 390, height: 960 });
  await page.screenshot({
    path: "docs/design-reference/proposal-register-phone.png",
    fullPage: true,
  });
  await page.locator("#theme").click();
  await page.locator("#language").click();
  await page.screenshot({
    path: "docs/design-reference/proposal-register-ar-dark.png",
    fullPage: true,
  });
  console.log(
    "Captured original review specimens; no application route was changed.",
  );
} finally {
  await browser.close();
}
