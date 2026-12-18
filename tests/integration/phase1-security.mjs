// Tests only the isolated local foundation and synthetic accounts created by phase1.mjs.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import {
  createHash,
  createDecipheriv,
  createCipheriv,
  randomBytes,
} from "node:crypto";
import pg from "pg";
import * as oidc from "openid-client";
const env = JSON.parse(await readFile(".local/phase1-env.json"));
const settings = JSON.parse(await readFile(".local/phase1-settings.json"));
assert.equal(env.AUTH_ORIGIN, "http://localhost:3100");
assert.equal(new URL(env.PLATFORM_DATABASE_URL).port, "55432");
const fixtures = JSON.parse(await readFile(".local/test-completed.json"));
const results = [];
const check = async (name, fn) => {
  await fn();
  results.push({ name, status: "passed" });
  console.log("PASS", name);
};
const hash = (s) => createHash("sha256").update(s).digest("hex");
const store = new pg.Client({ connectionString: env.AUTH_DATABASE_URL });
await store.connect();
const admin = new pg.Client({
  connectionString: `postgresql://local_admin:${settings.admin}@127.0.0.1:55432/gulf_platform`,
});
await admin.connect();
const runtime = new pg.Client({ connectionString: env.PLATFORM_DATABASE_URL });
await runtime.connect();
async function session(user) {
  const key = hash("session:" + user.cookie);
  const row = (
    await store.query(
      "SELECT value FROM auth_records WHERE key=$1 AND expires_at>now()",
      [key],
    )
  ).rows[0];
  assert(row, "Test session expired; rerun real registration tests");
  const b = Buffer.from(row.value, "base64url");
  const d = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(env.AUTH_SESSION_KEY, "hex"),
    b.subarray(0, 12),
  );
  d.setAuthTag(b.subarray(12, 28));
  const data = JSON.parse(
    Buffer.concat([d.update(b.subarray(28)), d.final()]).toString(),
  );
  if (data.tokenExpiresAt < Date.now() + 30000) {
    const config = await oidc.discovery(
      new URL(env.OIDC_ISSUER),
      env.OIDC_CLIENT_ID,
      env.OIDC_CLIENT_SECRET,
      oidc.ClientSecretPost(env.OIDC_CLIENT_SECRET),
      { execute: [oidc.allowInsecureRequests] },
    );
    const token = await oidc.refreshTokenGrant(config, data.refreshToken);
    data.accessToken = token.access_token;
    data.refreshToken = token.refresh_token ?? data.refreshToken;
    data.idToken = token.id_token ?? data.idToken;
    data.tokenExpiresAt = Date.now() + token.expires_in * 1000;
    const iv = randomBytes(12);
    const c = createCipheriv(
      "aes-256-gcm",
      Buffer.from(env.AUTH_SESSION_KEY, "hex"),
      iv,
    );
    const encrypted = Buffer.concat([
      c.update(JSON.stringify(data)),
      c.final(),
    ]);
    await store.query("UPDATE auth_records SET value=$2 WHERE key=$1", [
      key,
      Buffer.concat([iv, c.getAuthTag(), encrypted]).toString("base64url"),
    ]);
  }
  user.accessToken = data.accessToken;
  user.csrf = data.csrf;
  return data;
}
const api = (user, path, method = "GET", body) =>
  fetch(env.PLATFORM_API_URL + "/v1" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(user ? { authorization: "Bearer " + user.accessToken } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
const a = fixtures.a,
  b = fixtures.b;
await session(a);
await session(b);
try {
  await check("two independent tenants are provisioned", async () => {
    assert.notEqual(a.tenantId, b.tenantId);
    assert.notEqual(a.userId, b.userId);
    assert.equal((await api(a, "/tenants/" + a.tenantId)).status, 200);
    assert.equal((await api(b, "/tenants/" + b.tenantId)).status, 200);
  });
  await check("anonymous resource and mutation requests denied", async () => {
    for (const path of [
      "/auth/me",
      "/tenants/" + a.tenantId,
      "/tenants/" + a.tenantId + "/audit-logs",
    ])
      assert.equal((await api(null, path)).status, 401);
    assert.equal(
      (
        await api(null, "/tenants/" + a.tenantId, "PATCH", {
          companyName: "Denied",
        })
      ).status,
      401,
    );
  });
  await check(
    "cross-tenant reads, updates, audit access and deletion denied",
    async () => {
      for (const [actor, target] of [
        [a, b],
        [b, a],
      ]) {
        assert.equal(
          (await api(actor, "/tenants/" + target.tenantId)).status,
          404,
        );
        assert.equal(
          (
            await api(actor, "/tenants/" + target.tenantId, "PATCH", {
              companyName: "Forbidden",
            })
          ).status,
          404,
        );
        assert.equal(
          (await api(actor, "/tenants/" + target.tenantId + "/audit-logs"))
            .status,
          404,
        );
        assert(
          [404, 405].includes(
            (await api(actor, "/tenants/" + target.tenantId, "DELETE")).status,
          ),
        );
      }
    },
  );
  await check("profile only returns the authenticated membership", async () => {
    const body = await (await api(a, "/auth/me")).json();
    assert.deepEqual(
      body.memberships.map((m) => m.id),
      [a.tenantId],
    );
    assert.equal(body.user.id, a.userId);
    assert(!JSON.stringify(body).includes("accessToken"));
  });
  await check("public role/tenant/owner mass assignment rejected", async () => {
    for (const protectedField of ["role", "tenantId", "owner_id"])
      assert.equal(
        (
          await api(a, "/onboarding/company", "POST", {
            companyName: "Test",
            country: "SA",
            phone: "+966501234567",
            timeZone: "Asia/Riyadh",
            consent: true,
            [protectedField]: "super_admin",
          })
        ).status,
        400,
      );
  });
  await check(
    "company onboarding is idempotent under concurrent retries",
    async () => {
      const replies = await Promise.all(
        Array.from({ length: 4 }, () =>
          api(a, "/onboarding/company", "POST", {
            companyName: "Retry must not duplicate",
            country: "SA",
            phone: "+966501234567",
            timeZone: "Asia/Riyadh",
            consent: true,
          }),
        ),
      );
      for (const r of replies) {
        assert.equal(r.status, 201);
        assert.equal((await r.json()).tenantId, a.tenantId);
      }
      assert.equal(
        Number(
          (
            await admin.query(
              "SELECT count(*) FROM tenant_memberships WHERE user_id=$1",
              [a.userId],
            )
          ).rows[0].count,
        ),
        1,
      );
    },
  );
  await check(
    "runtime role cannot bypass RLS or own tenant tables",
    async () => {
      const roles = await runtime.query(
        "SELECT rolsuper,rolbypassrls FROM pg_roles WHERE rolname=current_user",
      );
      assert.equal(roles.rows[0].rolsuper, false);
      assert.equal(roles.rows[0].rolbypassrls, false);
      assert.equal(
        Number(
          (
            await runtime.query(
              "SELECT count(*) FROM pg_tables WHERE tablename IN ('tenants','tenant_memberships','audit_logs') AND tableowner=current_user",
            )
          ).rows[0].count,
        ),
        0,
      );
    },
  );
  await check(
    "PostgreSQL denies unscoped and cross-tenant table reads/writes",
    async () => {
      assert.equal((await runtime.query("SELECT id FROM tenants")).rowCount, 0);
      await runtime.query("BEGIN");
      await runtime.query(
        "SELECT set_config('app.actor_id',$1,true),set_config('app.tenant_id',$2,true)",
        [a.userId, b.tenantId],
      );
      assert.equal(
        (
          await runtime.query("SELECT id FROM tenants WHERE id=$1", [
            b.tenantId,
          ])
        ).rowCount,
        0,
      );
      assert.equal(
        (
          await runtime.query("SELECT id FROM audit_logs WHERE tenant_id=$1", [
            b.tenantId,
          ])
        ).rowCount,
        0,
      );
      assert.equal(
        (
          await runtime.query(
            "UPDATE tenants SET company_name=$1 WHERE id=$2",
            ["Denied", b.tenantId],
          )
        ).rowCount,
        0,
      );
      await runtime.query("ROLLBACK");
      assert.equal((await runtime.query("SELECT id FROM tenants")).rowCount, 0);
      for (const query of [
        "UPDATE tenant_memberships SET role_name='company_owner'",
        "DELETE FROM tenants",
        "INSERT INTO tenants(company_name,country,phone,time_zone) VALUES('Denied','SA','+966501234567','Asia/Riyadh')",
      ]) {
        await assert.rejects(
          () => runtime.query(query),
          (e) => e.code === "42501",
        );
      }
    },
  );
  await check("read-only role can read but cannot update company", async () => {
    await admin.query(
      "UPDATE tenant_memberships SET role_name='read_only_auditor' WHERE tenant_id=$1 AND user_id=$2",
      [b.tenantId, b.userId],
    );
    try {
      assert.equal((await api(b, "/tenants/" + b.tenantId)).status, 200);
      assert.equal(
        (
          await api(b, "/tenants/" + b.tenantId, "PATCH", {
            companyName: "Denied",
          })
        ).status,
        404,
      );
    } finally {
      await admin.query(
        "UPDATE tenant_memberships SET role_name='company_owner' WHERE tenant_id=$1 AND user_id=$2",
        [b.tenantId, b.userId],
      );
    }
  });
  await check(
    "BFF cross-origin and missing-CSRF mutations rejected",
    async () => {
      const body = new URLSearchParams({ companyName: "Denied", csrf: a.csrf });
      const response = await fetch(env.AUTH_ORIGIN + "/api/v1/company", {
        method: "POST",
        headers: {
          cookie: "gulf_session=" + a.cookie,
          origin: "https://attacker.invalid",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
      });
      assert.equal(response.status, 403);
      const noCsrf = await fetch(env.AUTH_ORIGIN + "/api/v1/company", {
        method: "POST",
        headers: {
          cookie: "gulf_session=" + a.cookie,
          origin: env.AUTH_ORIGIN,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "companyName=Denied",
      });
      assert.equal(noCsrf.status, 403);
    },
  );
  await check(
    "forged session cookies and malformed tokens denied",
    async () => {
      assert.equal(
        (
          await fetch(env.AUTH_ORIGIN + "/api/v1/auth/me", {
            headers: {
              cookie: "gulf_session=" + randomBytes(32).toString("base64url"),
            },
          })
        ).status,
        401,
      );
      const bad = {
        ...a,
        accessToken: a.accessToken.slice(0, -8) + "tampered",
      };
      assert.equal((await api(bad, "/auth/me")).status, 401);
    },
  );
  await check(
    "unknown and SQL-shaped tenant identifiers cannot select data",
    async () => {
      assert.equal(
        (await api(a, "/tenants/00000000-0000-4000-8000-000000000001")).status,
        404,
      );
      assert.equal(
        (await api(a, "/tenants/" + encodeURIComponent("' OR 1=1 --"))).status,
        404,
      );
    },
  );
  await check("wrong callback state cannot issue a session", async () => {
    const r = await fetch(
      env.AUTH_ORIGIN + "/api/v1/auth/callback?code=invalid&state=invalid",
      { redirect: "manual" },
    );
    assert.equal(r.status, 307);
    assert(!String(r.headers.get("set-cookie")).includes("gulf_session="));
  });
  await check(
    "SQL and API company protections detect removed defenses",
    async () => {
      // Temporarily disable only the SELECT policy inside a transaction; rollback always restores it.
      await admin.query("BEGIN");
      try {
        await admin.query("ALTER TABLE tenants DISABLE ROW LEVEL SECURITY");
        await admin.query("SET LOCAL ROLE platform_runtime");
        const leaked = await admin.query("SELECT id FROM tenants WHERE id=$1", [
          b.tenantId,
        ]);
        assert.equal(
          leaked.rowCount,
          1,
          "Isolation assertion must detect removal of RLS",
        );
      } finally {
        await admin.query("ROLLBACK");
      }
      assert.equal(
        (
          await runtime.query("SELECT id FROM tenants WHERE id=$1", [
            b.tenantId,
          ])
        ).rowCount,
        0,
      );
    },
  );
  await writeFile(".local/test-completed.json", JSON.stringify(fixtures), {
    mode: 0o600,
  });
} finally {
  await writeFile(
    "docs/phase1/security-results.json",
    JSON.stringify(results, null, 2),
  );
  await Promise.all([store.end(), admin.end(), runtime.end()]);
}
