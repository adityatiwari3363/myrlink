// Read-only UI inventory before the separately approved enterprise redesign.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
const origin = "http://localhost:3100";
const browser = await chromium.launch();
const results = [],
  issues = [];
await mkdir("docs/phase1/before", { recursive: true });
try {
  for (const width of [1920, 1440, 1024, 768, 390, 360]) {
    for (const locale of ["en", "ar"]) {
      for (const theme of ["light", "dark"]) {
        const context = await browser.newContext({
          viewport: { width, height: 960 },
        });
        await context.addCookies([
          { name: "myrlink_locale", value: locale, url: origin },
          { name: "myrlink_theme", value: theme, url: origin },
        ]);
        const page = await context.newPage();
        let consoleErrors = 0,
          failedRequests = 0;
        const failureDetails = [];
        page.on("pageerror", () => consoleErrors++);
        page.on("requestfailed", (request) => {
          failedRequests++;
          failureDetails.push({
            path: new URL(request.url()).pathname,
            reason: request.failure()?.errorText,
          });
        });
        for (const kind of ["login", "register"]) {
          const path = (locale === "ar" ? "/ar" : "") + "/" + kind;
          const response = await page.goto(origin + path);
          await page.evaluate(() => document.fonts.ready);
          const layout = await page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth > innerWidth,
            dir: document.documentElement.dir,
            headings: document.querySelectorAll("h1").length,
          }));
          assert.equal(response.status(), 200);
          assert.equal(layout.dir, locale === "ar" ? "rtl" : "ltr");
          if (layout.overflow)
            issues.push({ path, width, theme, issue: "horizontal overflow" });
          if (layout.headings !== 1)
            issues.push({ path, width, theme, issue: "heading count" });
          if ([1440, 390].includes(width))
            await page.screenshot({
              path: `docs/phase1/before/${kind}-${locale}-${theme}-${width}.png`,
              fullPage: true,
            });
          if (width === 390) {
            const axe = await new AxeBuilder({ page })
              .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
              .analyze();
            for (const v of axe.violations)
              issues.push({
                path,
                width,
                theme,
                issue: v.id,
                impact: v.impact,
                count: v.nodes.length,
              });
          }
          results.push({
            path,
            width,
            theme,
            ...layout,
            consoleErrors,
            failedRequests,
            failureDetails: [...failureDetails],
          });
        }
        await context.close();
      }
    }
  }
  const context = await browser.newContext();
  await context.addCookies([
    { name: "myrlink_locale", value: "en", url: origin },
  ]);
  const page = await context.newPage();
  await page.goto(origin + "/api/v1/auth/login");
  const password = page.locator("[name=password]");
  await password.fill("SyntheticUiOnly9!");
  const toggle = page.locator(
    'button[data-password-toggle],button[aria-controls="password"]',
  );
  if (await toggle.count()) {
    await toggle.first().click();
    assert.equal(await password.getAttribute("type"), "text");
    await toggle.first().click();
    assert.equal(await password.getAttribute("type"), "password");
    results.push({
      name: "identity-provider password visibility control",
      status: "passed",
    });
  } else issues.push({ issue: "password visibility selector not verified" });
  await page.screenshot({
    path: "docs/phase1/before/keycloak-login.png",
    fullPage: true,
  });
  const providerAxe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  for (const v of providerAxe.violations)
    issues.push({
      path: "identity-provider login",
      issue: v.id,
      impact: v.impact,
      count: v.nodes.length,
    });
  await context.close();
  for (const path of [
    "/.env.local",
    "/.local/phase1-settings.json",
    "/services/platform-api/src/main.ts",
  ])
    assert.equal((await fetch(origin + path)).status, 404);
  results.push({
    name: "private filesystem paths return 404",
    status: "passed",
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    await p
      .context()
      .addCookies([
        { name: "myrlink_locale", value: "en", url: "http://localhost:3000" },
      ]);
    const r = await p.goto("http://localhost:3000/", { timeout: 10000 });
    await p.screenshot({
      path: "docs/phase1/before/home-3000.png",
      fullPage: true,
    });
    results.push({
      name: "requested localhost:3000",
      status: r.status(),
      title: await p.title(),
      heading: await p.locator("h1").innerText(),
    });
    await p.close();
  } catch {
    results.push({
      name: "requested localhost:3000",
      status: "unavailable; inspected isolated localhost:3100 preview",
    });
  }
} finally {
  await browser.close();
  await writeFile(
    "docs/phase1/presentation-results.json",
    JSON.stringify(
      { runAt: new Date().toISOString(), results, issues },
      null,
      2,
    ),
  );
}
console.log(JSON.stringify({ layouts: results.length, issues }));
