# Local setup and deployment gates

The current MYRLINK website is reviewed on port 3000. With the existing local identity/database services running, build using `node scripts/phase1-web.mjs build --public` and start using `node scripts/phase1-web.mjs start --public`. The default start without `--public` serves the separate port 3100 test preview. Only the local loopback address is bound.

## Phase 1 local review — 17 December 2026

No production deployment occurred. Do not expose the local development Keycloak, Mailpit or database ports. The existing port 3000 website process is preserved; review Phase 1 at http://localhost:3100/login and /register. Use Node 24 and npm.cmd in PowerShell.

This machine's ignored .local/runtime contains checksum-verified Keycloak 26.8.3 and Mailpit 1.35.1; .local/tools contains a Windows PostgreSQL 18.7 binary distribution. Java is available from the local Android Studio JBR. These are machine prerequisites, not committed portable binaries or proof of a clean-machine installation. Secrets are generated in ignored files and never printed. Do not copy development credentials into production.

```powershell
npm.cmd --prefix services/platform-api run build
node scripts/phase1-local.mjs
node scripts/phase1-web.mjs build
node scripts/phase1-web.mjs start
```

PostgreSQL pg_ctl may require running outside the restricted sandbox to start a local process. The script initializes only its own loopback cluster/migration ledger and starts its own private services; do not stop an unrelated port 3000 process. Build uses a fresh ignored .next-phase1-build-* directory to avoid OneDrive locks on previous generated cache files. The start script uses the recorded successful build. .env.local existing keys are preserved; .local/phase1-env.json supplies explicit isolated preview settings.

```powershell
npm.cmd run check
npm.cmd --prefix services/platform-api run build
node tests/integration/phase1.mjs
node tests/integration/phase1-security.mjs
node tests/integration/phase1-lifecycle.mjs
node tests/integration/phase1-registration-edge.mjs
node tests/integration/phase1-presentation.mjs
npx.cmd playwright test --config playwright.phase1.config.ts navigation.spec.ts home-artwork.spec.ts
node scripts/check-phase1-public-secrets.mjs
npm.cmd audit --audit-level=high
npm.cmd --prefix services/platform-api audit --audit-level=high
```

Registration creates fresh synthetic fixtures for the following security/lifecycle scripts. Run them in that order; lifecycle intentionally invalidates sessions and changes a synthetic password. No credentials are printed. Recovery emails remain inside Mailpit. The rollback-only RLS mutation is restricted to the isolated 55432 database; never point these scripts at production. Integration tests require the running Keycloak/API/database/web services, not mocks.

Alternative Compose path: node scripts/configure-phase1-compose.mjs generates ignored compose.env/Redis configuration. Review `docker compose --env-file .local/compose.env -f infra/compose.yaml config` locally without sharing its expanded secrets, then run only in an authorized local Docker environment. Compose/Redis/container builds have **not** been executed here. Do not combine their ports with the already-running native services. Existing imported realms are not updated by --import-realm: reviewed recovery/audience/theme changes need an explicit operator migration or a new isolated realm; never delete an identity DB to apply a theme.

CI now includes backend dependency install/build/audit alongside existing frontend checks. Remote CI itself and infrastructure integration in CI were not run. Before production: hardened Keycloak start mode, TLS/exact callbacks, real SMTP/TLS/delivery, rate-limit ingress, Redis/failure/concurrency tests, private DB/API networks, least privilege, secret manager/rotation, backup/restore and retention policy, monitoring, operational MFA recovery, accessibility/design acceptance and independent security review. PBX/CCTV/invoicing/project integrations require their own later approvals. No compliance/certification is established.

## Historical Phase 0 setup

Current application commands (Windows PowerShell):

```powershell
npm.cmd ci
npm.cmd run dev
# For an isolated production preview, stop only your own prior process first:
npm.cmd run build
npm.cmd start
```

Use Node 24 and http://localhost:3000. A process was already running at discovery and was reused; it was not stopped, rebuilt or replaced. npm ci is documentation, not a command executed during discovery. Existing production operations guidance remains docs/DEPLOYMENT.md.

Current checks:

```powershell
npm.cmd run check
npm.cmd audit --audit-level=high
npx.cmd playwright test tests/e2e/navigation.spec.ts tests/e2e/home-artwork.spec.ts --workers=2 --timeout=60000
```

Today's results include one fractional-pixel browser assertion failure; see TEST_REPORT.md. No SaaS startup command exists yet. Docker, psql and gitleaks were not found on PATH during discovery; this does not prove whether desktop applications or remote services exist elsewhere. Engine availability is Unverified. Before Phase 1 integration tests, provide a working Docker/Compose runtime or approved local PostgreSQL/Redis/identity endpoints. Do not substitute mocks for database isolation or real identity acceptance.

After approval, add local Compose services for platform API, application PostgreSQL, separate identity DB, Keycloak, Redis and an isolated test-mail sink. Keep privileged ports private/bound locally; add health/readiness checks and volume ownership. Use operator-provided or locally generated secrets, never committed default production passwords. .env.example must contain placeholders only; server credentials never use NEXT_PUBLIC_. No external user messages or real carrier tests are needed for local validation.

Before any production release: configure HTTPS domains and exact identity callbacks/logout URLs; set issuer/audience and cookie policies; verify MFA/email/backup/restore; authorize operator/SIP connectivity; restrict PBX control interfaces; assess privacy, data region, retention and consent; validate recording storage and billing webhooks in their phases; configure audit/metrics/alerts, service identities, secret/key rotation, rollback and capacity tests. Keep billing/calling/recording features disabled until their own acceptance checks. No Saudi PDPL/CST/ZATCA or 6,000-extension capacity claim is established by this plan.

Phase 1 approval is permission to implement the proposed local foundation only. Publishing, production provider configuration and real outbound calling each remain separate authorization gates.
