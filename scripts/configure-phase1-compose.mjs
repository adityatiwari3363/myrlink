// Generate local-only credentials. Does not start containers or overwrite existing credentials.
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
await mkdir(".local", { recursive: true });
const fresh = () => randomBytes(32).toString("hex");
let s;
try {
  s = JSON.parse(await readFile(".local/phase1-settings.json"));
} catch {
  s = {
    admin: fresh(),
    runtime: fresh(),
    web: fresh(),
    identity: fresh(),
    oidc: fresh(),
    session: fresh(),
    keycloakAdmin: fresh(),
    redis: fresh(),
  };
  await writeFile(".local/phase1-settings.json", JSON.stringify(s), {
    mode: 0o600,
  });
}
if (!s.redis) {
  s.redis = fresh();
  await writeFile(".local/phase1-settings.json", JSON.stringify(s), {
    mode: 0o600,
  });
}
const values = {
  POSTGRES_PASSWORD: s.admin,
  PLATFORM_PASSWORD: s.runtime,
  WEB_PASSWORD: s.web,
  IDENTITY_PASSWORD: s.identity,
  KEYCLOAK_ADMIN_PASSWORD: s.keycloakAdmin,
  OIDC_CLIENT_SECRET: s.oidc,
  REDIS_PASSWORD: s.redis,
};
await writeFile(
  ".local/compose.env",
  Object.entries(values)
    .map(([k, v]) => `${k}=${v}`)
    .join("\n"),
  { mode: 0o600 },
);
await writeFile(
  ".local/redis.conf",
  `bind 0.0.0.0\nprotected-mode yes\nrequirepass ${s.redis}\nappendonly yes\n`,
  { mode: 0o600 },
);
const env = {
  AUTH_ORIGIN: "http://localhost:3100",
  OIDC_ISSUER: "http://localhost:8080/realms/gulf-support",
  OIDC_CLIENT_ID: "gulf-web",
  OIDC_CLIENT_SECRET: s.oidc,
  AUTH_SESSION_KEY: s.session,
  AUTH_STORE: "redis",
  REDIS_URL: `redis://:${s.redis}@127.0.0.1:56379`,
  AUTH_DATABASE_URL: `postgresql://web_sessions:${s.web}@127.0.0.1:55432/gulf_platform`,
  PLATFORM_API_URL: "http://127.0.0.1:4100",
  PLATFORM_DATABASE_URL: `postgresql://platform_runtime:${s.runtime}@127.0.0.1:55432/gulf_platform`,
  SITE_ENV: "development",
};
await writeFile(".local/phase1-env.json", JSON.stringify(env), { mode: 0o600 });
await mkdir("infra/keycloak/gulf-support/login/resources/img", {
  recursive: true,
});
await mkdir("infra/keycloak/gulf-support/login/resources/fonts", {
  recursive: true,
});
for (const theme of ["light", "dark"])
  await copyFile(
    `public/brand/gulf-support-${theme}.png`,
    `infra/keycloak/gulf-support/login/resources/img/logo-${theme}.png`,
  );
await copyFile(
  "public/fonts/inter-latin-variable.woff2",
  "infra/keycloak/gulf-support/login/resources/fonts/inter.woff2",
);
await copyFile(
  "public/fonts/space-grotesk-latin-variable.woff2",
  "infra/keycloak/gulf-support/login/resources/fonts/space.woff2",
);
console.log(
  "Local Compose configuration generated in .local. Use it only for development; never commit these credentials.",
);
