// Local-only services. Generated credentials remain in ignored files and are never printed.
/* eslint-disable security/detect-non-literal-fs-filename */
import {
  readFile,
  writeFile,
  mkdir,
  copyFile,
  cp,
  access,
  open,
} from "node:fs/promises";
import { resolve, join } from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import pg from "pg";
const root = resolve("."),
  local = resolve(".local");
await mkdir(local, { recursive: true });
await mkdir(join(local, "logs"), { recursive: true });
const exists = async (p) =>
  access(p).then(
    () => true,
    () => false,
  );
const secret = () => randomBytes(32).toString("hex");
let settings;
const settingsFile = join(local, "phase1-settings.json");
if (await exists(settingsFile))
  settings = JSON.parse(await readFile(settingsFile, "utf8"));
else {
  settings = {
    admin: secret(),
    runtime: secret(),
    web: secret(),
    identity: secret(),
    oidc: secret(),
    session: secret(),
    keycloakAdmin: secret(),
  };
  await writeFile(settingsFile, JSON.stringify(settings), { mode: 0o600 });
}
const pgBin = resolve(
  ".local/tools/node_modules/@embedded-postgres/windows-x64/native/bin",
);
const data = join(local, "postgres-data");
if (!(await exists(join(data, "PG_VERSION")))) {
  const passwordFile = join(local, "pg-init-password");
  await writeFile(passwordFile, settings.admin, { mode: 0o600 });
  execFileSync(
    join(pgBin, "initdb.exe"),
    [
      "-D",
      data,
      "-U",
      "local_admin",
      "--pwfile=" + passwordFile,
      "--auth-host=scram-sha-256",
      "--auth-local=scram-sha-256",
      "--encoding=UTF8",
      "--locale=C",
    ],
    { stdio: "ignore", windowsHide: true },
  );
}
const adminUrl = `postgresql://local_admin:${settings.admin}@127.0.0.1:55432/postgres`;
let db = new pg.Client({ connectionString: adminUrl });
try {
  await db.connect();
} catch {
  execFileSync(
    join(pgBin, "pg_ctl.exe"),
    [
      "-D",
      data,
      "-l",
      join(local, "logs/postgres.log"),
      "-o",
      "-p 55432 -h 127.0.0.1",
      "start",
    ],
    { stdio: "ignore", windowsHide: true },
  );
  db = new pg.Client({ connectionString: adminUrl });
  await db.connect();
}
for (const name of ["gulf_platform", "gulf_identity"]) {
  if (
    !(await db.query("SELECT 1 FROM pg_database WHERE datname=$1", [name]))
      .rowCount
  )
    await db.query(`CREATE DATABASE ${name}`);
}
await db.end();
db = new pg.Client({
  connectionString: adminUrl.replace(/postgres$/, "gulf_platform"),
});
await db.connect();
await db.query(
  "CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY)",
);
if (
  !(await db.query("SELECT 1 FROM schema_migrations WHERE version='001'"))
    .rowCount
) {
  await db.query(
    await readFile(
      "services/platform-api/migrations/001_foundation.sql",
      "utf8",
    ),
  );
  await db.query("INSERT INTO schema_migrations VALUES ('001')");
}
for (const [role, password] of [
  ["platform_runtime", settings.runtime],
  ["web_sessions", settings.web],
])
  await db.query(`ALTER ROLE ${role} LOGIN PASSWORD '${password}'`);
if (
  !(await db.query("SELECT 1 FROM pg_roles WHERE rolname='identity_runtime'"))
    .rowCount
)
  await db.query(
    `CREATE ROLE identity_runtime LOGIN PASSWORD '${settings.identity}'`,
  );
await db.query("ALTER DATABASE gulf_identity OWNER TO identity_runtime");
await db.query("REVOKE CONNECT ON DATABASE gulf_identity FROM PUBLIC");
await db.query("GRANT CONNECT ON DATABASE gulf_identity TO identity_runtime");
await db.query("REVOKE CONNECT ON DATABASE gulf_platform FROM PUBLIC");
await db.query(
  "GRANT CONNECT ON DATABASE gulf_platform TO platform_runtime,web_sessions",
);
await db.end();
const env = {
  AUTH_ORIGIN: process.env.AUTH_ORIGIN || "http://localhost:3100",
  OIDC_ISSUER: "http://localhost:8080/realms/gulf-support",
  OIDC_CLIENT_ID: "gulf-web",
  OIDC_CLIENT_SECRET: settings.oidc,
  AUTH_SESSION_KEY: settings.session,
  AUTH_STORE: "postgres",
  AUTH_DATABASE_URL: `postgresql://web_sessions:${settings.web}@127.0.0.1:55432/gulf_platform`,
  PLATFORM_API_URL: "http://127.0.0.1:4100",
  PLATFORM_DATABASE_URL: `postgresql://platform_runtime:${settings.runtime}@127.0.0.1:55432/gulf_platform`,
  SITE_ENV: "development",
};
await writeFile(join(local, "phase1-env.json"), JSON.stringify(env), {
  mode: 0o600,
});
// Preserve any existing operator configuration; only add absent Phase 1 keys.
let dotenv = (await exists(".env.local"))
  ? await readFile(".env.local", "utf8")
  : "";
for (const [name, value] of Object.entries(env))
  if (!dotenv.split(/\r?\n/).some((line) => line.startsWith(name + "=")))
    dotenv += `\n${name}=${value}`;
await writeFile(".env.local", dotenv + "\n", { mode: 0o600 });
const theme = resolve("infra/keycloak/gulf-support/login/resources");
await mkdir(join(theme, "img"), { recursive: true });
await mkdir(join(theme, "fonts"), { recursive: true });
await copyFile(
  "public/brand/gulf-support-light.png",
  join(theme, "img/logo-light.png"),
);
await copyFile(
  "public/brand/gulf-support-dark.png",
  join(theme, "img/logo-dark.png"),
);
await copyFile(
  "public/fonts/inter-latin-variable.woff2",
  join(theme, "fonts/inter.woff2"),
);
await copyFile(
  "public/fonts/space-grotesk-latin-variable.woff2",
  join(theme, "fonts/space.woff2"),
);
const realm = JSON.parse(
  await readFile("infra/keycloak/realm-template.json", "utf8"),
);
realm.clients[0].secret = settings.oidc;
realm.smtpServer.host = "127.0.0.1";
const kc = resolve(".local/runtime/keycloak-26.8.3");
await mkdir(join(kc, "data/import"), { recursive: true });
await writeFile(
  join(kc, "data/import/gulf-support-realm.json"),
  JSON.stringify(realm),
  { mode: 0o600 },
);
await cp("infra/keycloak/gulf-support", join(kc, "themes/gulf-support"), {
  recursive: true,
});
async function running(url) {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(1500) })).ok;
  } catch {
    return false;
  }
}
async function starting(name) {
  try {
    const pid = Number(await readFile(join(local, `${name}.pid`), "utf8"));
    if (!Number.isSafeInteger(pid) || pid < 1) return false;
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
async function launch(name, command, args, extra = {}) {
  const log = await open(join(local, `logs/${name}.log`), "a");
  const child = spawn(command, args, {
    cwd: root,
    env: { ...process.env, ...extra },
    stdio: ["ignore", log.fd, log.fd],
    windowsHide: true,
    detached: true,
  });
  child.unref();
  await writeFile(join(local, `${name}.pid`), String(child.pid));
}
if (
  !(await running("http://127.0.0.1:8025/api/v1/info")) &&
  !(await starting("mailpit"))
)
  await launch("mailpit", resolve(".local/runtime/mailpit/mailpit.exe"), [
    "--listen",
    "127.0.0.1:8025",
    "--smtp",
    "127.0.0.1:1025",
    "--database",
    join(local, "mailpit.db"),
  ]);
if (
  !(await running(
    "http://localhost:8080/realms/gulf-support/.well-known/openid-configuration",
  )) &&
  !(await starting("keycloak"))
)
  await launch("keycloak", process.execPath, ["scripts/keycloak-java.mjs"], {
    JAVA_HOME:
      process.env.JAVA_HOME || "C:/Program Files/Android/Android Studio/jbr",
    KC_DB: "postgres",
    KC_DB_URL: "jdbc:postgresql://127.0.0.1:55432/gulf_identity",
    KC_DB_USERNAME: "identity_runtime",
    KC_DB_PASSWORD: settings.identity,
    KC_BOOTSTRAP_ADMIN_USERNAME: "local-operator",
    KC_BOOTSTRAP_ADMIN_PASSWORD: settings.keycloakAdmin,
  });
if (
  !(await running("http://127.0.0.1:4100/v1/health/live")) &&
  !(await starting("platform"))
)
  await launch(
    "platform",
    process.execPath,
    ["services/platform-api/dist/main.js"],
    env,
  );
console.log(
  "Local foundation started. Keycloak may need a minute for first startup. Credentials were saved only to ignored local files.",
);
