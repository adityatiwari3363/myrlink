// Record our local labelled concept illustrations, including baked-in localized text.
/* eslint-disable security/detect-non-literal-fs-filename */
import { chromium } from "@playwright/test";
import { mkdir, writeFile, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
const root = resolve("."),
  output = resolve(root, "public/media"),
  recordings = resolve(root, "docs/demo-recordings");
const locales = process.argv.includes("--locale=ar")
  ? ["ar"]
  : process.argv.includes("--locale=en")
    ? ["en"]
    : ["en", "ar"];
await mkdir(output, { recursive: true });
await mkdir(recordings, { recursive: true });
const browser = await chromium.launch();
try {
  for (const locale of locales)
    for (const slug of [
      "ip-pbx",
      "ip-cctv",
      "custom-software",
      "invoicing-system",
    ]) {
      const name = `${slug}${locale === "ar" ? "-ar" : ""}`;
      const source = await browser.newPage();
      await source.context().addCookies([
        {
          name: "myrlink_locale",
          value: locale,
          url: "http://localhost:3000",
        },
      ]);
      await source.goto(
        `http://localhost:3000${locale === "ar" ? "/ar" : ""}/${slug}`,
      );
      await source.locator(".product-hero .product-visual").waitFor();
      const markup = await source
        .locator(".product-hero .product-visual")
        .evaluate((el) => el.outerHTML);
      const htmlClass =
        (await source.locator("html").getAttribute("class")) || "";
      const styles = await source
        .locator("link[rel=stylesheet]")
        .evaluateAll((els) => els.map((el) => el.href));
      const css = await Promise.all(
        styles.map((url) =>
          source.request
            .get(url)
            .then(async (response) =>
              (await response.text()).replace(
                /url\((['"]?)([^)'"\s]+)\1\)/g,
                (whole, _quote, path) =>
                  path.startsWith("data:")
                    ? whole
                    : `url("${new URL(path, url).href}")`,
              ),
            ),
        ),
      );
      const scene = `<!doctype html><html lang="${locale === "ar" ? "ar-SA" : "en"}" dir="${locale === "ar" ? "rtl" : "ltr"}" data-theme="light" class="${htmlClass}"><head><base href="http://localhost:3000"><meta charset="utf-8"><style>${css.join("\n")}</style><style>body{margin:0;background:#f3f5ff;overflow:hidden;display:grid;place-items:center}.product-visual{width:900px!important;height:530px!important;max-width:none!important}.visual-dashboard{width:610px!important;max-width:none!important}.dashboard-content{min-height:315px!important}.dashboard-main{padding:28px!important}.dashboard-bar{font-size:10px!important}.dashboard-greeting{font-size:18px!important}.visual-mini-cards span{font-size:11px!important}.concept-feed{height:104px!important}.product-visual>figcaption{font-size:10px!important;bottom:12px!important}.motion-toggle{display:none!important}.sticker-one{right:90px!important;top:35px!important}.sticker-two{left:70px!important;bottom:70px!important}.sticker-three{right:70px!important;bottom:55px!important}.visual-orbit{width:600px!important;height:400px!important}</style></head><body>${markup}</body></html>`;
      await source.close();
      const context = await browser.newContext({
        viewport: { width: 960, height: 540 },
        recordVideo: { dir: recordings, size: { width: 960, height: 540 } },
      });
      const page = await context.newPage();
      await page.setContent(scene);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      const metadata = await page.evaluate(() => ({
        language: document.documentElement.lang,
        direction: document.documentElement.dir,
        fontFamily: getComputedStyle(document.body).fontFamily,
        visibleText: document.body.innerText,
      }));
      if (
        locale === "ar" &&
        (!/[\u0600-\u06ff]/.test(metadata.visibleText) ||
          metadata.direction !== "rtl")
      )
        throw new Error("Arabic recording requires Arabic text and RTL");
      await page.screenshot({ path: resolve(output, `${name}-poster.png`) });
      await page.waitForTimeout(7000);
      const video = page.video();
      await context.close();
      await copyFile(await video.path(), resolve(output, `${name}-demo.webm`));
      await writeFile(
        resolve(output, `${name}-metadata.json`),
        JSON.stringify(metadata, null, 2),
        "utf8",
      );
      const caption =
        locale === "ar"
          ? "عرض توضيحي متحرك، دون اتصال مباشر أو بيانات عملاء."
          : "Animated concept demonstration. No live connection or customer data.";
      await writeFile(
        resolve(output, `${slug}-${locale}.vtt`),
        `WEBVTT\n\n00:00.000 --> 00:20.000\n${caption}\n`,
        "utf8",
      );
      console.log(
        `Created ${slug}: ${metadata.language}, ${metadata.direction}, ${metadata.fontFamily}.`,
      );
    }
} finally {
  await browser.close();
}
