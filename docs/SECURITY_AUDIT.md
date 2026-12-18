# Defensive security review

The frontend continuation retained the existing OIDC callbacks, Keycloak MFA/recovery flow, NestJS authorization and PostgreSQL RLS. The public search endpoint validates query shape, caps input and output, uses the existing distributed limiter, and reads only a fixed published catalogue. Highlighting uses React text nodes and fixed markup. It issues no tenant queries or external fetches. Review covered categories 1, 2, 3, 11, 13, 14, 16, 17, 19, 20, 21, 24, 25, 28, 29 and 30. Fresh local results include 14 isolation/security checks and 11 authentication lifecycle checks. Production Redis, ingress, TLS, SMTP and Git history remain unverified.

## Current Phase 1 continuation — 17 December 2026

Both security references and applicable categories were reread before continuation. The current authentication/database foundation was inspected and tested locally with two synthetic tenants. This review is not production verification or a security certificate. No new critical authentication bypass was observed in the executed checks. Remaining production and new-design/search gates prevent a Phase 1 completion claim.

### Category dispositions for the implemented surface

Fixed means an implemented defense was exercised, not a guarantee of comprehensive safety. Unverified includes incomplete deployment/provider verification. The historical no-auth table below no longer describes current applicability.

| # | Category | Status and evidence/limit |
|---|---|---|
| 1 | Access control | Fixed locally: anonymous/API/dashboard denial; future product resources not implemented |
| 2 | IDOR/BOLA | Fixed locally: tenant resource checks and two-account direct API/SQL tests |
| 3 | Keys/secrets | Unverified overall: pattern and actual-value public-artifact scans passed; no Git history/production review |
| 4 | Price manipulation | Not Applicable: no authoritative financial transaction |
| 5 | Negative quantities | Not Applicable: no cart/order/invoice calculations |
| 6 | Fake payment | Not Applicable: no payment acceptance |
| 7 | Coupon abuse | Not Applicable: no redemption |
| 8 | Privilege escalation | Fixed locally: trusted owner provisioning; role/tenant/owner injection rejected |
| 9 | Authentication/OTP | Fixed in tested flows: actual verification, mandatory MFA, preserved authenticator after reset; operational lost-MFA recovery pending |
| 10 | Prompt injection | Not Applicable: no product AI integration |
| 11 | XSS | Unverified comprehensively: React escaping/CSP retained; future search highlight tests pending |
| 12 | Malicious uploads | Not Applicable: no upload surface |
| 13 | Environment exposure | Unverified overall: sampled HTTP private paths denied and public-value scan passed; history unavailable |
| 14 | SQL injection | Fixed for tested API inputs: bound queries/strict schemas; SQL-shaped tenant IDs rejected |
| 15 | JWT | Fixed for tested malformed/revoked tokens: explicit algorithm/issuer/audience/signature/expiry/introspection |
| 16 | Rate limits/DoS | Unverified: distributed counters/body/timeouts configured; production ingress/Redis/load not exercised |
| 17 | RLS | Fixed for current tenant tables: non-owner roles, FORCE RLS, direct SQL and rollback mutation tests |
| 18 | Random tokens | Fixed by CSPRNG and provider tokens; callback replay/flow expiry controls present |
| 19 | CSRF | Fixed for tested writes: exact origin/host and CSRF; 403 observed |
| 20 | CORS | Fixed for current same-origin mutation surface; no wildcard/credentialed external API |
| 21 | SSRF | Unverified comprehensively: fixed configured endpoints and discovery-origin checks; no request-selected URL fetch |
| 22 | Sessions | Fixed in tested local lifecycle: server encryption, bounded cookies/TTL/rotation/revocation; concurrent refresh remains unverified |
| 23 | OAuth/SSO | Fixed in tested OIDC code/PKCE/state/nonce flow; real callbacks and replay rejection |
| 24 | Prototype pollution | Fixed input boundary: strict schemas/explicit mapping, no recursive merges |
| 25 | ReDoS | Unverified comprehensively: bounded simple patterns inspected; no load test |
| 26 | WebSocket hijacking | Not Applicable: no product WebSocket API |
| 27 | SSTI | Unverified comprehensively: fixed provider/templates and escaped React/plain-text contact; external mail delivery not tested |
| 28 | Dependencies | Fixed at audit time: frontend/backend npm audits zero advisories; remote CI not run |
| 29 | Mass assignment | Fixed for implemented company endpoints: unknown/protected fields rejected in real API tests |
| 30 | Misconfiguration | Unverified production: local loopback/no-store/safe errors/CSP checked; TLS, SMTP, backups, Docker/Redis and operations pending |

### Resolved authentication issue

| Required field | Evidence |
|---|---|
| Vulnerability | Password recovery could replace/remove an existing authenticator under the default provider recovery flow |
| Severity | High — recovery must not silently reduce an enrolled user's authentication factors |
| Affected file/line | infra/keycloak/realm-template.json:130 selects custom flow; custom flow definition at line 675; app/api/v1/auth/callback/route.ts:54 handles recovery intent |
| Description/evidence | Custom reset flow excludes reset-OTP; recovery callback never creates an application session and revokes its temporary refresh credential. The exported default reset flow remains present but is not selected |
| Impact | An email/password reset must not become an MFA bypass or silently enroll a replacement authenticator |
| Recommended/implemented fix | Password-only recovery, preserve authenticator credential, then require normal password+OTP login; existing realms need the explicit reviewed provider configuration update |
| Actual test result | Real lifecycle script passed reset, unchanged authenticator credential identity, no recovery-issued app session, new password+existing OTP login, expired/reused reset-link denial |
| Status | Fixed in the tested local realm and tracked fresh-realm template; production configuration Unverified |

Integration corrections also verified: trusted claims/basic scope and separate API/introspection audiences; typed cross-origin 403 handling; narrow provider logout CSP destination and working browser logout/revocation; multibyte CSRF comparison no longer throws; Arabic submit labels corrected. These are implementation/availability fixes, not fabricated independent exploit findings. Provider light-header contrast was a separately observed accessibility defect and is documented in TEST_REPORT.md.

### Remaining gates and limitations

Actual Redis/Compose/container behavior, HTTPS/hardened Keycloak, production identity/SMTP config, ingress limits, refresh concurrency, backup/restore, retention/deletion policy, monitoring and operator MFA-recovery procedures remain Unverified/Pending. No production privacy/regulatory claim, external telephony, camera access or financial compliance has been verified. No private export or product endpoint exists; denial of unknown routes is not proof of future export authorization. API-source permission mutation testing remains pending; the executed mutation is SQL RLS only.

Stage 5 visual approval, MYRLINK asset rollout, full theme/design/accessibility acceptance and implemented/tested public search are Pending Phase 1 scope. Search needs its own least-privilege published-content index and tests proving private tenant/auth/audit data never appears. No deployment or Phase 2 has started.

## Historical Phase 0 — 16 December 2026

Scope: current local marketing source, configuration and sampled runtime behavior. This is not SaaS implementation, a penetration-test certificate or a production all-clear. No confirmed exploitable vulnerability was established in the inspected existing paths. Missing target features are gaps, not evidence of an existing authorization bypass. Existing source references and SECURITY-PLAN.md were read. Authentication/database categories must be reassessed before Phase 1.

## All 30 category dispositions

“Unverified” below means local evidence exists but full deployment/provider verification is incomplete. “Not Applicable” applies only to today's code, never automatically to the proposed SaaS platform. No category is labelled Fixed merely because a feature does not exist.

| # | Category | Current status / evidence | Target work |
| --- | --- | --- | --- |
| 1 | Broken access control | Unverified: intentionally public contact/health only; no private resources | Pending: service/data-level membership and permission checks |
| 2 | IDOR/BOLA | Not Applicable: no owned DB objects | Pending: two-tenant object isolation |
| 3 | Exposed keys | Unverified: 706-file pattern scan, zero findings; history unavailable | Keep tokens/SIP/provider credentials server-only |
| 4 | Price manipulation | Not Applicable: no checkout/prices | Pending Phase 4: authoritative billing |
| 5 | Negative quantity | Not Applicable: no orders or inventory | Pending: quotas/billing constraints |
| 6 | Fake payment | Not Applicable: no payment workflow | Pending: authenticated verified provider events |
| 7 | Coupon abuse | Not Applicable: no coupons | Reassess if introduced |
| 8 | Privilege escalation | Not Applicable: no accounts/roles | Pending: server-granted roles; public signup cannot grant platform admin |
| 9 | Authentication/OTP | Not Applicable: routes missing | Pending: real IdP, MFA, bounded verification/recovery |
| 10 | Prompt injection | Not Applicable: no runtime AI | Reassess if AI added; asset-generation tooling is not an app AI endpoint |
| 11 | XSS | Unverified: React rendering, escaped JSON-LD, runtime nonce CSP, unit checks pass | Recheck new user/company fields and auth theme |
| 12 | Uploads | Not Applicable: fixed public assets only | Pending before recording/voicemail upload features |
| 13 | Environment exposure | Unverified: placeholder template and ignore rules; no Git history | Expanded scoped scans; key rotation if actual exposure found |
| 14 | SQL/NoSQL injection | Not Applicable: no SQL DB; Redis uses fixed command structure | Pending: parameterized queries and strict schemas |
| 15 | JWT | Not Applicable: no app tokens | Pending: maintained OIDC/JWT validation, fixed issuer/audience |
| 16 | Rate limit/DoS | Unverified: mocked atomic counters/IP limits, request bounds; real ingress untested | Auth/recovery limits, pooled DB limits, edge controls |
| 17 | RLS | Not Applicable: no PostgreSQL/Supabase tables | Pending: least-privilege roles/policies and real isolation tests |
| 18 | Predictable tokens | Unverified: crypto.randomBytes nonce source inspected | Pending: cryptographic session/state/recovery lifecycle |
| 19 | CSRF | Unverified: strict contact origin/host tests pass | Add session mutation checks and protocol-correct OIDC state |
| 20 | CORS | Unverified: same-origin design, no wildcard found | Explicit trusted service/BFF origins if introduced |
| 21 | SSRF | Unverified: fixed provider URLs, validated Redis host and invoicing allowlist | Fixed OIDC discovery/PBX integration destinations |
| 22 | Sessions | Not Applicable: theme/locale are preferences | Pending: opaque HttpOnly sessions, rotation/revocation/expiry |
| 23 | OAuth/SSO | Not Applicable: no provider | Pending: code/PKCE/state/nonce and exact redirects |
| 24 | Prototype pollution | Unverified: strict contact schema, no recursive untrusted merges found | Strict new DTOs and event payloads |
| 25 | ReDoS | Unverified: bounded simple field validation inspected | Bound auth/search/numbering inputs |
| 26 | WebSockets | Not Applicable: none | Pending Phase 3: origin/auth/channel isolation |
| 27 | SSTI | Unverified: fixed plain-text contact email construction | Safe auth mail/theme and notification templates |
| 28 | Dependencies | Unverified in full: npm audit currently zero; lockfile/CI/Dependabot inspected | Audit/pin all new services/images; registry result is time-bound |
| 29 | Mass assignment | Unverified: strict schema tests reject unknown fields | Reject tenant_id/owner/role and privilege fields |
| 30 | Misconfiguration | Unverified: local hardened headers/noindex; hosting untested | Secret management, readiness, private control network and operations |

## Findings and release gaps

### G1 — SaaS identity and tenant foundation absent (implementation gap)

- Severity: High if this site is promoted as a tenant platform; no current bypass claimed.
- Affected locations: package.json:12, app/api (only contact/health), absent auth/application routes.
- Description/evidence: /login, /register, /dashboard and /api/v1/auth/me return 404; no user/tenant schema or identity dependency.
- Impact: cannot securely onboard companies or operate private PBX resources.
- Recommended fix: approve and implement the Phase 1 identity/membership/API/database plan before domain CRUD.
- Implemented fix: none, Phase 0 only. Actual test result: missing routes confirmed, not an auth-denial test.
- Status: Pending. Remaining risk: no identity, role or tenant isolation evidence until real implementation/tests.

### G2 — Provider and hosted controls unverified

- Severity: Medium. Affected files: lib/security.ts:72, lib/rateLimit.ts:3, app/api/contact/route.ts:23, next.config.ts.
- Description/evidence: local contact form disabled; configuration gate and trusted ingress requirements inspected. Local HTTP cannot verify production TLS/DNS, mail/bot/Redis delivery or retention.
- Impact: enquiry availability and production protections cannot be assumed.
- Recommended fix: configure authorized staging providers and verify ingress, anti-bot, delivery and outage behavior with synthetic data.
- Implemented fix: none; existing fail-closed behavior retained. Actual test result: mocked unit controls pass; real services not tested.
- Status: Unverified. Remaining risk: provider, privacy and deployment configuration.

### G3 — History scan unavailable and scanner scope limited

- Severity: Low. Affected locations: scripts/scan-secrets.mjs:1, absent .git.
- Description/evidence: no Git repository; scanner skips real .env files and backup caches and uses limited common patterns. Root inventory found only .env.example.
- Impact: zero scanner findings cannot prove all credentials/history clean.
- Recommended fix: preserve existing source, initialize Git only when authorized, configure gitleaks and separately review deployment/secret stores without printing values.
- Implemented fix: none. Actual test result: source/current-build pattern scan passed; no history scan possible.
- Status: Unverified. Remaining risk: arbitrary secret formats, external stores and historical artifacts.

### G4 — Browser layout assertion precision

- Severity: Low (test reliability, not a confirmed security flaw). Affected file: tests/e2e/navigation.spec.ts:32.
- Description/evidence: exact expected 726px versus observed 725.9999771118164px; other eight targeted checks passed.
- Impact: brittle regression signal; do not treat as visible overflow or suppress failures.
- Recommended fix: after approval, wait for animation and use a small explicit numeric tolerance while retaining focus/overflow assertions.
- Implemented fix: none in discovery. Actual test result: 8 passed, 1 failed.
- Status: Pending. Remaining risk: full browser suite not rerun in Phase 0.

No production deployment, test call, customer-data use, email delivery, destructive migration or load testing was performed. Readiness of health is process-only today; do not reuse it as proof of database/PBX readiness. Regulatory/commercial/capacity claims require separate evidence.
