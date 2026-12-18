// Synthetic local registration validation; never sends mail outside Mailpit.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
const fixtures = JSON.parse(await readFile(".local/test-completed.json"));
const origin = "http://localhost:3100",
  results = [];
const browser = await chromium.launch();
try {
  for (const kind of ["invalid-email", "duplicate-email"]) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(origin + "/api/v1/auth/login?intent=register");
    await page
      .locator("[name=email]")
      .fill(kind === "invalid-email" ? "invalid-address" : fixtures.a.email);
    await page.locator("[name=firstName]").fill("Synthetic");
    await page.locator("[name=lastName]").fill("Validation");
    await page.locator("input[type=submit],button[type=submit]").last().click();
    assert(!(await context.cookies()).some((c) => c.name === "gulf_session"));
    if (kind === "invalid-email")
      assert(
        (await page.locator("input:invalid").count()) > 0 ||
          (await page.locator('[aria-invalid="true"]').count()) > 0,
      );
    else {
      const body = await page.locator("body").innerText();
      results.push({
        name: "duplicate registration enumeration review",
        status: /already exists|already registered|already in use/i.test(body)
          ? "pending: provider explicitly identifies duplicate email"
          : "generic or continuation response; no session issued",
      });
    }
    results.push({
      name: kind + " cannot create an application session",
      status: "passed",
    });
    await context.close();
  }
} finally {
  await browser.close();
  await writeFile(
    "docs/phase1/registration-edge-results.json",
    JSON.stringify({ runAt: new Date().toISOString(), results }, null, 2),
  );
}
console.log(JSON.stringify(results));
