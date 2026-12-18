// Read-only visual reference inspection. Never imports reference assets into the app.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
const browser = await chromium.launch();
const results = [];
await mkdir("docs/design-reference", { recursive: true });
try {
  for (const width of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    try {
      const response = await page.goto("https://www.avaya.com/en/", {
        waitUntil: "domcontentloaded",
        timeout: 45000,
      });
      await page.waitForTimeout(2500);
      const styles = await page.evaluate(() => {
        const sample = (selector) =>
          Array.from(document.querySelectorAll(selector))
            .filter((el) => el.getBoundingClientRect().width > 0)
            .slice(0, 8)
            .map((el) => {
              const s = getComputedStyle(el),
                r = el.getBoundingClientRect();
              return {
                element: el.tagName,
                fontFamily: s.fontFamily,
                fontSize: s.fontSize,
                fontWeight: s.fontWeight,
                lineHeight: s.lineHeight,
                letterSpacing: s.letterSpacing,
                color: s.color,
                background: s.backgroundColor,
                radius: s.borderRadius,
                padding: s.padding,
                width: Math.round(r.width),
                height: Math.round(r.height),
              };
            });
        return {
          title: document.title,
          body: sample("body"),
          headings: sample("h1,h2"),
          navigation: sample("header nav a,nav a"),
          buttons: sample("a[class*=btn],button"),
          overflow: document.documentElement.scrollWidth > innerWidth,
        };
      });
      await page.screenshot({
        path: `docs/design-reference/avaya-${width}.png`,
        fullPage: true,
      });
      results.push({ width, status: response.status(), ...styles });
    } catch (error) {
      results.push({ width, status: "unverified", reason: error.name });
    }
    await page.close();
  }
} finally {
  await browser.close();
}
await writeFile(
  "docs/design-reference/observations.json",
  JSON.stringify(
    {
      observedAt: new Date().toISOString(),
      url: "https://www.avaya.com/en/",
      results,
    },
    null,
    2,
  ),
);
console.log(JSON.stringify(results));
