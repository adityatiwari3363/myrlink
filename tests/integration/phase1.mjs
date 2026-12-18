// Real local Keycloak + PostgreSQL + browser tests. Never run against production.
/* eslint-disable security/detect-non-literal-fs-filename */
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import {
  randomUUID,
  randomBytes,
  createHmac,
  createHash,
  createDecipheriv,
} from "node:crypto";
import { chromium } from "playwright";
import pg from "pg";
const env = JSON.parse(await readFile(".local/phase1-env.json", "utf8"));
if(process.env.PHASE1_TEST_ORIGIN)env.AUTH_ORIGIN=process.env.PHASE1_TEST_ORIGIN;
assert(["http://localhost:3100","http://localhost:3000"].includes(env.AUTH_ORIGIN));
assert.equal(new URL(env.PLATFORM_DATABASE_URL).hostname, "127.0.0.1");
assert.equal(new URL(env.PLATFORM_DATABASE_URL).port, "55432");
const results = [];
async function check(name, fn) {
  await fn();
  results.push({ name, status: "passed" });
  console.log("PASS", name);
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
function totp(secret) {
  let bits = "";
  for (const c of secret.replace(/\s|=/g, "").toUpperCase()) {
    const n = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c);
    assert(n >= 0);
    bits += n.toString(2).padStart(5, "0");
  }
  const bytes = Buffer.from(
    (bits.match(/.{8}/g) || []).map((b) => parseInt(b, 2)),
  );
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const hash = createHmac("sha1", bytes).update(counter).digest();
  const offset = hash[19] & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(
    6,
    "0",
  );
}
async function mailFor(email) {
  for (let i = 0; i < 30; i++) {
    const data = await (
      await fetch("http://127.0.0.1:8025/api/v1/messages")
    ).json();
    const message = data.messages?.find((m) =>
      m.To?.some((t) => t.Address === email),
    );
    if (message) {
      const full = await (
        await fetch("http://127.0.0.1:8025/api/v1/message/" + message.ID)
      ).json();
      const html = full.HTML || full.Text;
      const links = [...html.matchAll(/https?:\/\/[^\s"<>]+/g)].map((m) =>
        m[0].replaceAll("&amp;", "&"),
      );
      const url = links.find(
        (u) =>
          u.startsWith("http://localhost:8080/") &&
          u.includes("login-actions/action-token"),
      );
      if (url) return url;
    }
    await pause(300);
  }
  throw Error("Local verification mail was not received");
}
const browser = await chromium.launch();
async function account(label) {
  const context = await browser.newContext();
  await context.addCookies([
    { name: "myrlink_locale", value: "en", url: env.AUTH_ORIGIN },
  ]);
  const page = await context.newPage();
  const user = {
    email: `phase1-${label}-${randomUUID().slice(0, 8)}@example.test`,
    password: "TestLocal9!" + randomBytes(16).toString("hex"),
    company: "Phase One " + label.toUpperCase() + " Company",
  };
  await page.goto(env.AUTH_ORIGIN + "/api/v1/auth/login?intent=register");
  await page.locator("[name=email]").fill(user.email);
  await page.locator("[name=firstName]").fill("Phase One");
  await page.locator("[name=lastName]").fill(label.toUpperCase() + " Tester");
  if (await page.locator("[name=password]").count()) {
    await page.locator("[name=password]").fill(user.password);
    await page.locator('[name="password-confirm"]').fill(user.password);
  }
  await page.locator("input[type=submit],button[type=submit]").last().click();
  for (let step = 0; step < 10; step++) {
    await page.waitForLoadState("domcontentloaded");
    if (new URL(page.url()).origin === env.AUTH_ORIGIN) break;
    const title = (await page.locator("#kc-page-title").innerText()).trim();
    console.log("Identity step:", title);
    if (await page.locator('[name="password-new"]').count()) {
      await page.locator('[name="password-new"]').fill(user.password);
      await page.locator('[name="password-confirm"]').fill(user.password);
      await page
        .locator("input[type=submit],button[type=submit]")
        .last()
        .click();
    } else if (await page.locator("[name=totp]").count()) {
      if (await page.locator("#mode-manual").count())
        await page.locator("#mode-manual").click();
      user.otpSecret = (
        await page.locator("#kc-totp-secret-key").innerText()
      ).replace(/\s/g, "");
      await writeFile(`.local/partial-${label}.json`, JSON.stringify(user), {
        mode: 0o600,
      });
      await page.locator("[name=totp]").fill(totp(user.otpSecret));
      if (await page.locator("[name=userLabel]").count())
        await page.locator("[name=userLabel]").fill("Local integration test");
      await page
        .locator("input[type=submit],button[type=submit]")
        .last()
        .click();
    } else if (/verif.*email|email.*verif/i.test(title)) {
      user.verificationLink = await mailFor(user.email);
      await page.goto(user.verificationLink);
    } else
      throw Error(
        "Unrecognized identity step: " +
          title +
          "; field names: " +
          (await page
            .locator("input")
            .evaluateAll((els) => els.map((e) => e.name).join(","))),
      );
  }
  assert.equal(
    new URL(page.url()).pathname,
    "/register",
    "Verified identity must return to company onboarding",
  );
  assert(user.otpSecret, "MFA enrollment must be required");
  await page.locator("[name=companyName]").fill(user.company);
  await page.locator("[name=phone]").fill("+966501234567");
  await page.locator("[name=consent]").check();
  await page
    .getByRole("button", { name: "Create company workspace", exact: true })
    .click();
  await page.waitForURL(env.AUTH_ORIGIN + "/dashboard");
  assert.equal(await page.locator("h1").innerText(), user.company);
  const profile = await (
    await context.request.get(env.AUTH_ORIGIN + "/api/v1/auth/me")
  ).json();
  user.tenantId = profile.memberships[0].id;
  user.userId = profile.user.id;
  const cookie = (await context.cookies()).find(
    (c) => c.name === "gulf_session",
  );
  assert(cookie?.httpOnly);
  assert.equal(cookie.sameSite, "Lax");
  user.cookie = cookie.value;
  const store = new pg.Client({ connectionString: env.AUTH_DATABASE_URL });
  await store.connect();
  const row = await store.query("SELECT value FROM auth_records WHERE key=$1", [
    createHash("sha256")
      .update("session:" + cookie.value)
      .digest("hex"),
  ]);
  await store.end();
  const b = Buffer.from(row.rows[0].value, "base64url");
  const cipher = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(env.AUTH_SESSION_KEY, "hex"),
    b.subarray(0, 12),
  );
  cipher.setAuthTag(b.subarray(12, 28));
  const session = JSON.parse(
    Buffer.concat([cipher.update(b.subarray(28)), cipher.final()]).toString(),
  );
  user.accessToken = session.accessToken;
  user.subject = session.subject;
  user.csrf = session.csrf;
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await writeFile(`.local/test-${label}.json`, JSON.stringify(user), {
    mode: 0o600,
  });
  return { user, context, page };
}
try {
  await check("anonymous API and dashboard access denied", async () => {
    assert.equal(
      (await fetch(env.PLATFORM_API_URL + "/v1/auth/me")).status,
      401,
    );
    const p = await browser.newPage();
    await p
      .context()
      .addCookies([
        { name: "myrlink_locale", value: "en", url: env.AUTH_ORIGIN },
      ]);
    await p.goto(env.AUTH_ORIGIN + "/dashboard");
    assert.equal(new URL(p.url()).pathname, "/login");
    await p.close();
  });
  const a = await account("a");
  results.push({
    name: "Company A registration, email verification, required MFA, company transaction and dashboard",
    status: "passed",
  });
  console.log("PASS Company A full registration");
  const b = await account("b");
  results.push({
    name: "Company B independent real registration and dashboard",
    status: "passed",
  });
  console.log("PASS Company B full registration");
  await mkdir("docs/phase1", { recursive: true });
  await a.page.screenshot({
    path: "docs/phase1/dashboard-desktop.png",
    fullPage: true,
  });
  await writeFile(
    ".local/test-completed.json",
    JSON.stringify({ a: a.user, b: b.user }),
    { mode: 0o600 },
  );
  console.log("Real account fixtures created; credentials remain private.");
} finally {
  await writeFile(
    "docs/phase1/auth-results.json",
    JSON.stringify(results, null, 2),
  );
  await browser.close();
}
