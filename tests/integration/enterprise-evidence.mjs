import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const origin = "http://localhost:3000";
const folder = "docs/phase1/enterprise";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch();
const evidence = { layouts: [], errors: [], failedRequests: [], axe: [], performance: null };
try {
  for (const locale of ["en", "ar"]) {
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext();
      await context.addCookies([{ name: "myrlink_locale", value: locale, url: origin }, { name: "myrlink_theme", value: theme, url: origin }]);
      const page = await context.newPage();
      page.on("pageerror", error => evidence.errors.push(error.name));
      page.on("requestfailed", request => evidence.failedRequests.push({ path: new URL(request.url()).pathname, reason: request.failure()?.errorText }));
      const prefix = locale === "ar" ? "/ar" : "";
      for (const width of [1920, 1440, 1024, 768, 390, 360]) {
        await page.setViewportSize({ width, height: 1000 });
        for (const route of ["", "/login", "/register"]) {
          const response = await page.goto(origin + (prefix + route || "/"));
          await page.evaluate(() => document.fonts.ready);
          const layout = await page.evaluate(async () => {
            const heading = document.querySelector("h1");
            const style = getComputedStyle(heading);
            const family = style.fontFamily.split(",")[0];
            const fonts = await document.fonts.load(style.fontWeight + " " + style.fontSize + " " + family, heading.textContent);
            return { dir: document.documentElement.dir, overflow: document.documentElement.scrollWidth > innerWidth, font: family, weight: style.fontWeight, fontReady: fonts.some(font => font.status === "loaded") };
          });
          evidence.layouts.push({ locale, theme, width, route, ...layout });
          assert.equal(response.status(), 200);
          assert.equal(layout.dir, locale === "ar" ? "rtl" : "ltr");
          assert(!layout.overflow && layout.fontReady);
          if (width === 1440 || (width === 390 && !route)) {
            await page.screenshot({ path: folder + "/" + (route.slice(1) || "home") + "-" + locale + "-" + theme + "-" + width + ".png" });
          }
          if (route) continue;
          for (const path of ["/login", "/register"]) {
            const link = page.locator('header a[href="' + prefix + path + '"]:visible').first();
            assert(await link.isVisible());
            if (width === 1440 || width === 390) {
              await link.click();
              await page.waitForURL(origin + prefix + path);
              await page.goto(origin + (prefix || "/"));
            }
          }
        }
      }
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto(origin + (prefix || "/"));
      if (locale === "en" && theme === "light") {
        await page.locator(".enterprise-solution-grid").screenshot({ path: folder + "/four-solutions.png" });
        await page.locator(".solutions-disclosure summary").focus();
        await page.keyboard.press("ArrowDown");
        await page.locator(".enterprise-mega").screenshot({ path: folder + "/mega-menu.png" });
        await page.keyboard.press("Escape");
      }
      await page.locator(".global-search-trigger").focus();
      await page.keyboard.press("Meta+k");
      await page.locator("#global-search-input").fill(locale === "ar" ? "الفوترة" : "call routing");
      await page.getByRole("option").first().waitFor();
      const searchScan = await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
      evidence.axe.push({ page: "search", locale, theme, violations: searchScan.violations.map(v => ({ id: v.id, count: v.nodes.length })) });
      await page.locator(".global-search-dialog").screenshot({ path: folder + "/search-" + locale + "-" + theme + ".png" });
      await page.keyboard.press("Escape");
      assert(await page.locator(".global-search-trigger").evaluate(el => el === document.activeElement));
      await page.goto(origin + "/api/v1/auth/login?locale=" + locale);
      await page.locator("[name=password]").waitFor();
      await page.screenshot({ path: folder + "/keycloak-" + locale + "-" + theme + ".png" });
      const providerScan = await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
      evidence.axe.push({ page: "Keycloak login", locale, theme, violations: providerScan.violations.map(v => ({ id: v.id, count: v.nodes.length, targets: v.nodes.map(n => n.target) })) });
      await context.close();
    }
  }
  const page = await browser.newPage();
  await page.addInitScript(() => {
    window.localVitals = { lcpMs: 0, cls: 0 };
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) window.localVitals.lcpMs = Math.round(entry.startTime);
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.localVitals.cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.context().addCookies([{ name: "myrlink_locale", value: "en", url: origin }]);
  await page.goto(origin, { waitUntil: "networkidle" });
  evidence.performance = await page.evaluate(() => ({ ...window.localVitals, domContentLoadedMs: Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd), transferredBytes: performance.getEntriesByType("resource").reduce((sum, entry) => sum + entry.transferSize, 0) }));
} finally {
  await browser.close();
  await writeFile(folder + "/browser-results.json", JSON.stringify(evidence, null, 2));
}
console.log(JSON.stringify({ layouts: evidence.layouts.length, axe: evidence.axe, errors: evidence.errors, performance: evidence.performance }));
