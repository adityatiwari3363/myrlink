// Real local identity lifecycle; all accounts and mail are synthetic and isolated.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import {
  createHash,
  createDecipheriv,
  createHmac,
  randomBytes,
} from "node:crypto";
import { chromium } from "playwright";
import pg from "pg";
const env = JSON.parse(await readFile(".local/phase1-env.json"));
const settings = JSON.parse(await readFile(".local/phase1-settings.json"));
const fixtures = JSON.parse(await readFile(".local/test-completed.json"));
assert.equal(env.AUTH_ORIGIN, "http://localhost:3100");
assert.equal(new URL(env.AUTH_DATABASE_URL).port, "55432");
const browser = await chromium.launch();
const store = new pg.Client({ connectionString: env.AUTH_DATABASE_URL });
await store.connect();
const results = [];
const check = async (name, fn) => {
  await fn();
  results.push({ name, status: "passed" });
  console.log("PASS", name);
};
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const hash = (s) => createHash("sha256").update(s).digest("hex");
function otp(secret) {
  let bits = "";
  for (const c of secret)
    bits += "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
      .indexOf(c)
      .toString(2)
      .padStart(5, "0");
  const bytes = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const n = Buffer.alloc(8);
  n.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = createHmac("sha1", bytes).update(n).digest();
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1000000).padStart(
    6,
    "0",
  );
}
async function context(user) {
  const c = await browser.newContext();
  await c.addCookies([
    { name: "myrlink_locale", value: "en", url: env.AUTH_ORIGIN },
    ...(user
      ? [
          {
            name: "gulf_session",
            value: user.cookie,
            url: env.AUTH_ORIGIN,
            httpOnly: true,
            sameSite: "Lax",
          },
        ]
      : []),
  ]);
  return c;
}
async function login(user, oldCookie, wrongOtp = false) {
  const c = await context(oldCookie ? user : null);
  const page = await c.newPage();
  let callback;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/v1/auth/callback")
      callback = request.url();
  });
  await page.goto(env.AUTH_ORIGIN + "/api/v1/auth/login");
  await page.locator("[name=username]").fill(user.email);
  await page.locator("[name=password]").fill(user.password);
  await page.locator("[name=login]").click();
  await page.locator("[name=otp]").waitFor();
  if (wrongOtp) {
    const good = otp(user.otpSecret);
    await page
      .locator("[name=otp]")
      .fill(good.slice(0, -1) + String((Number(good.at(-1)) + 1) % 10));
    await page.locator("input[type=submit],button[type=submit]").last().click();
    assert.equal(new URL(page.url()).port, "8080");
    assert(
      !(await c.cookies()).some(
        (c) => c.name === "gulf_session" && c.value !== oldCookie,
      ),
    );
  }
  await page.locator("[name=otp]").fill(otp(user.otpSecret));
  await page.locator("input[type=submit],button[type=submit]").last().click();
  assert.equal(new URL(page.url()).pathname, "/dashboard");
  return { c, page, callback };
}
async function snapshot(user, c) {
  const cookie = (await c.cookies()).find((c) => c.name === "gulf_session");
  assert(cookie?.httpOnly);
  const row = (
    await store.query("SELECT value FROM auth_records WHERE key=$1", [
      hash("session:" + cookie.value),
    ])
  ).rows[0];
  const bytes = Buffer.from(row.value, "base64url");
  const d = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(env.AUTH_SESSION_KEY, "hex"),
    bytes.subarray(0, 12),
  );
  d.setAuthTag(bytes.subarray(12, 28));
  const data = JSON.parse(
    Buffer.concat([d.update(bytes.subarray(28)), d.final()]).toString(),
  );
  Object.assign(user, {
    cookie: cookie.value,
    accessToken: data.accessToken,
    csrf: data.csrf,
  });
  return data;
}
async function adminAuth() {
  const response = await fetch(
    "http://localhost:8080/realms/master/protocol/openid-connect/token",
    {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "password",
        client_id: "admin-cli",
        username: "local-operator",
        password: settings.keycloakAdmin,
      }),
    },
  );
  assert(response.ok);
  const data = await response.json();
  return {
    authorization: "Bearer " + data.access_token,
    "Content-Type": "application/json",
  };
}
async function mailbox() {
  return (await (await fetch("http://127.0.0.1:8025/api/v1/messages")).json())
    .messages;
}
async function resetEmail(email, before) {
  for (let i = 0; i < 40; i++) {
    const m = (await mailbox()).find(
      (m) =>
        !before.has(m.ID) &&
        /reset/i.test(m.Subject) &&
        m.To.some((t) => t.Address === email),
    );
    if (m) {
      const full = await (
        await fetch("http://127.0.0.1:8025/api/v1/message/" + m.ID)
      ).json();
      const links = [
        ...(full.HTML || full.Text).matchAll(
          /http:\/\/localhost:8080\/[^\s"<>]+/g,
        ),
      ].map((m) => m[0].replaceAll("&amp;", "&"));
      const url = links.find((s) => s.includes("login-actions/action-token"));
      if (url) return url;
    }
    await pause(250);
  }
  throw Error("Recovery email not received locally");
}
async function startRecovery(email) {
  const c = await context();
  const page = await c.newPage();
  await page.goto(env.AUTH_ORIGIN + "/forgot-password");
  await page.getByRole("link", { name: /Continue to secure recovery/ }).click();
  await page.getByRole("link", { name: /Forgot Password/i }).click();
  await page.locator("[name=username]").fill(email);
  await page.locator("input[type=submit],button[type=submit]").last().click();
  return {
    c,
    page,
    message: (await page.locator("body").innerText()).replace(/\s+/g, " "),
  };
}
let headers,
  originalLifespan = 300;
try {
  await store.query("DELETE FROM auth_limits WHERE key=$1", [
    hash("start:local-development"),
  ]);
  let aLogin;
  await check(
    "password sign-in requires MFA and rejects an incorrect code",
    async () => {
      aLogin = await login(fixtures.a, fixtures.a.cookie, true);
    },
  );
  await check(
    "successful sign-in rotates the application session",
    async () => {
      const old = fixtures.a.cookie;
      await snapshot(fixtures.a, aLogin.c);
      assert.notEqual(fixtures.a.cookie, old);
      assert.equal(
        (
          await store.query("SELECT 1 FROM auth_records WHERE key=$1", [
            hash("session:" + old),
          ])
        ).rowCount,
        0,
      );
    },
  );
  await check(
    "authorization callback replay cannot issue another session",
    async () => {
      const fresh = await context();
      const page = await fresh.newPage();
      await page.goto(aLogin.callback);
      assert.equal(new URL(page.url()).pathname, "/login");
      assert(!(await fresh.cookies()).some((c) => c.name === "gulf_session"));
      await fresh.close();
    },
  );
  await check(
    "logout removes browser/server sessions and revokes API access",
    async () => {
      const oldCookie = fixtures.a.cookie,
        oldToken = fixtures.a.accessToken;
      await aLogin.page
        .getByRole("button", { name: "Sign out", exact: true })
        .click();
      await pause(300);
      assert.equal(new URL(aLogin.page.url()).pathname, "/login");
      assert(
        !(await aLogin.c.cookies()).some((c) => c.name === "gulf_session"),
      );
      assert.equal(
        (
          await fetch(env.AUTH_ORIGIN + "/api/v1/auth/me", {
            headers: { cookie: "gulf_session=" + oldCookie },
          })
        ).status,
        401,
      );
      assert.equal(
        (
          await fetch(env.PLATFORM_API_URL + "/v1/auth/me", {
            headers: { authorization: "Bearer " + oldToken },
          })
        ).status,
        401,
      );
      await aLogin.c.close();
    },
  );
  headers = await adminAuth();
  const base = "http://localhost:8080/admin/realms/gulf-support";
  const realm = await (await fetch(base, { headers })).json();
  originalLifespan = realm.actionTokenGeneratedByUserLifespan;
  await check("expired password-recovery link is rejected", async () => {
    assert.equal(
      (
        await fetch(base, {
          method: "PUT",
          headers,
          body: JSON.stringify({ actionTokenGeneratedByUserLifespan: 1 }),
        })
      ).status,
      204,
    );
    const before = new Set((await mailbox()).map((m) => m.ID));
    const recovery = await startRecovery(fixtures.b.email);
    const link = await resetEmail(fixtures.b.email, before);
    await pause(2500);
    await recovery.page.goto(link);
    assert.equal(
      await recovery.page.locator('[name="password-new"]').count(),
      0,
    );
    assert(
      !(await recovery.c.cookies()).some((c) => c.name === "gulf_session"),
    );
    await recovery.c.close();
  });
  assert.equal(
    (
      await fetch(base, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          actionTokenGeneratedByUserLifespan: originalLifespan,
        }),
      })
    ).status,
    204,
  );
  let recovery, resetLink;
  await check(
    "recovery responses do not disclose whether an email exists",
    async () => {
      const unknown = await startRecovery(
        "not-an-account-" + randomBytes(8).toString("hex") + "@example.test",
      );
      const before = new Set((await mailbox()).map((m) => m.ID));
      recovery = await startRecovery(fixtures.b.email);
      assert.equal(recovery.message, unknown.message);
      resetLink = await resetEmail(fixtures.b.email, before);
      await unknown.c.close();
    },
  );
  await check(
    "real password reset completes without bypassing fresh MFA sign-in",
    async () => {
      await recovery.page.goto(resetLink);
      await recovery.page.locator('[name="password-new"]').waitFor();
      fixtures.b.password = "ChangedLocal9!" + randomBytes(16).toString("hex");
      await recovery.page
        .locator('[name="password-new"]')
        .fill(fixtures.b.password);
      await recovery.page
        .locator('[name="password-confirm"]')
        .fill(fixtures.b.password);
      if (await recovery.page.locator('[name="logout-sessions"]').count())
        await recovery.page.locator('[name="logout-sessions"]').check();
      await recovery.page
        .locator("input[type=submit],button[type=submit]")
        .last()
        .click();
      if (await recovery.page.locator("[name=otp]").count()) {
        await recovery.page
          .locator("[name=otp]")
          .fill(otp(fixtures.b.otpSecret));
        await recovery.page
          .locator("input[type=submit],button[type=submit]")
          .last()
          .click();
      }
      assert.equal(new URL(recovery.page.url()).pathname, "/login");
      assert(
        !(await recovery.c.cookies()).some((c) => c.name === "gulf_session"),
      );
    },
  );
  await check("used password-recovery link cannot be used again", async () => {
    const fresh = await context();
    const page = await fresh.newPage();
    await page.goto(resetLink);
    assert.equal(await page.locator('[name="password-new"]').count(), 0);
    assert(!(await fresh.cookies()).some((c) => c.name === "gulf_session"));
    await fresh.close();
    await recovery.c.close();
  });
  let bLogin;
  await check(
    "new password plus existing authenticator permits sign-in",
    async () => {
      bLogin = await login(fixtures.b);
      await snapshot(fixtures.b, bLogin.c);
    },
  );
  await check(
    "private dashboard renders in Arabic and on a phone",
    async () => {
      await bLogin.page.setViewportSize({ width: 390, height: 844 });
      await bLogin.page.goto(env.AUTH_ORIGIN + "/ar/dashboard");
      assert.equal(
        await bLogin.page.locator("html").getAttribute("dir"),
        "rtl",
      );
      assert.equal(
        await bLogin.page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      await bLogin.page.screenshot({
        path: "docs/phase1/dashboard-ar-phone.png",
        fullPage: true,
      });
    },
  );
  await check(
    "expired application sessions cannot read the profile or dashboard",
    async () => {
      await store.query(
        "UPDATE auth_records SET expires_at=now()-interval '1 second' WHERE key=$1",
        [hash("session:" + fixtures.b.cookie)],
      );
      assert.equal(
        (
          await bLogin.c.request.get(env.AUTH_ORIGIN + "/api/v1/auth/me")
        ).status(),
        401,
      );
      await bLogin.page.goto(env.AUTH_ORIGIN + "/dashboard");
      assert.equal(new URL(bLogin.page.url()).pathname, "/login");
    },
  );
  await writeFile(".local/test-completed.json", JSON.stringify(fixtures), {
    mode: 0o600,
  });
} finally {
  await writeFile(".local/test-completed.json", JSON.stringify(fixtures), {
    mode: 0o600,
  });
  if (headers)
    await fetch("http://localhost:8080/admin/realms/gulf-support", {
      method: "PUT",
      headers,
      body: JSON.stringify({
        actionTokenGeneratedByUserLifespan: originalLifespan,
      }),
    });
  await writeFile(
    "docs/phase1/lifecycle-results.json",
    JSON.stringify(results, null, 2),
  );
  await store.end();
  await browser.close();
}
