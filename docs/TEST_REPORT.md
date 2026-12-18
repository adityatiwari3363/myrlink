# Test report

## Enterprise continuation on localhost:3000

The revised production build compiled and type checked. ESLint and all 39 unit tests passed. The local BFF and platform readiness routes returned 200. Two synthetic companies completed real registration, email verification, password setup and MFA at port 3000. Fourteen real isolation/security checks, 11 lifecycle checks, and invalid and duplicate registration checks also passed. Password recovery preserved the existing authenticator.

The Chromium sweep in [browser-results.json](phase1/enterprise/browser-results.json) recorded 72 page/width/language/theme combinations with no horizontal overflow. It confirmed loaded Oxygen 300 and IBM Plex Sans Arabic 400 headings, visible account links and actual navbar navigation. All eight search and Keycloak login axe samples passed. There were zero page exceptions and one aborted browser request. One local desktop navigation measured LCP 1,260 ms, CLS 0, DOMContentLoaded 1,253 ms and approximately 975 KB transferred. This is a single local sample rather than a Lighthouse score or field data.

Screenshots: [desktop](phase1/enterprise/home-en-light-1440.png), [phone](phase1/enterprise/home-en-light-390.png), [dark](phase1/enterprise/home-en-dark-1440.png), [RTL](phase1/enterprise/home-ar-light-1440.png), [menu](phase1/enterprise/mega-menu.png), [search](phase1/enterprise/search-en-light.png), [solutions](phase1/enterprise/four-solutions.png), [login](phase1/enterprise/login-en-light-1440.png), [register](phase1/enterprise/register-en-light-1440.png), [Arabic login](phase1/enterprise/login-ar-light-1440.png), [Arabic register](phase1/enterprise/register-ar-light-1440.png), [Keycloak](phase1/enterprise/keycloak-ar-dark.png), [synthetic dashboard](phase1/dashboard-desktop.png).

The initial 94-test browser suite passed 90 checks. Its four failures identified two out-of-date English/Arabic navigation expectations, an under-contrast keyboard hint and a search sequence sensitive to hydration and rapid close/reopen. Selectors now assert the updated labels. The shortcut hint now uses full-opacity text. The search code ignores queued close events when the modal has already reopened. Full assistive-technology coverage, every individual Keycloak state, Safari and Firefox remain unverified.

All four previously failing checks passed on a targeted rerun against the final production build. The 90 initial passes and four final rerun passes account for all 94 checks across the two runs.

## Current Phase 1 continuation — 17 December 2026

Tests below were executed against the actual local source and isolated services. Historical pass reports were not treated as sufficient. Synthetic accounts/mail only; no deployment, external messages or customer/production data.

| Executed check | Actual result |
|---|---|
| npm.cmd run check | Passed: lint/typecheck, 31 unit tests in 4 files, credential-pattern scan (3,038 files, zero findings at that run) |
| Subsequent lint/typecheck/unit after new test scripts | Passed with two script-only lint warnings; scoped explanations added for public baseline hashes and trusted filesystem paths. Final npm.cmd run lint and npm.cmd run typecheck both passed with no warnings/errors |
| npm.cmd --prefix services/platform-api run build | Passed |
| node scripts/phase1-web.mjs build | Passed fresh isolated production builds, including corrected Arabic labels |
| node tests/integration/phase1.mjs | 3 grouped checks passed: anonymous denial and two complete independent real Keycloak registrations, email verification, password setup, mandatory authenticator, company/owner transaction and dashboard |
| node tests/integration/phase1-security.mjs | 14 checks passed against actual API/PostgreSQL; direct requests, cross-tenant reads/updates/audit/deletion denial, role injection, concurrent idempotency, grants/RLS, auditor, CSRF/origin, forged sessions/tokens, SQL-shaped IDs and bad callback |
| Final security mutation check | Actual rollback-only removal of tenant RLS is detected; restored policy denies again. Existing test label says SQL and API protections, but this mutation exercises SQL RLS only; API permission-source removal was not tested |
| node tests/integration/phase1-lifecycle.mjs | 11 checks passed: wrong OTP, login rotation, callback replay, logout/revocation, expired/reused recovery links, generic recovery response, real reset preserving authenticator, fresh password+OTP login, Arabic phone dashboard and expired session |
| node tests/integration/phase1-registration-edge.mjs | Invalid/duplicate email cannot create an app session; duplicate registration did not expose an explicit already-exists message in this sampled flow |
| navigation.spec.ts + home-artwork.spec.ts on updated 3100 preview | All 9 passed; sidebar bounds/focus/Escape/backdrop/resize, both locales, artwork hover/reset/pause/reduced-motion |
| phase1-presentation.mjs | 48 login/register combinations at 1920/1440/1024/768/390/360px, EN/AR, light/dark: HTTP 200, one h1, correct direction, no horizontal overflow or page exceptions. Mobile auth-entry axe samples had no violations |
| Keycloak password visibility | Actual show/hide control toggled text/password successfully |
| Private files through web origin | .env.local, .local settings and service source paths returned 404 |
| Final dependency readiness | /api/v1/health/ready and private /v1/health/ready both returned HTTP 200 with status ready |
| localhost:3000 homepage | HTTP 200 and screenshot captured; existing process preserved |
| Frontend and backend npm audit | Initial restricted registry attempts failed; authorized network reruns both passed with zero reported vulnerabilities |
| Known actual local secret values vs public artifacts | 74 public files/active static build/sampled HTML inspected; zero matches. Values never printed |
| Baseline review | Real git diff --no-index against 81-file saved snapshot; 13 changed existing files inspected, plus new authentication/API/SQL/theme/config/tests. Git status/history unavailable because no Git repository exists |

Presentation network inspection recorded net::ERR_ABORTED requests while repeated pages navigated/prefetched; no page exceptions were recorded. Aborted navigation requests are not described as successful network deliveries. Initial provider axe found one serious color-contrast violation on #kc-header-wrapper (white on #f7f8fd, 1.06 ratio). A minimal paired light/dark text override was applied to the provider theme and retested; final results are in phase1/presentation-results.json. This small accessibility correction is separate from the pending substantial redesign.

Evidence: phase1/*-results.json, phase1/before/*.png, dashboard-desktop.png, dashboard-ar-phone.png, design-reference/observations.json and screenshots. Design-proposal screenshots are review artifacts, not implemented application screenshots. Full WCAG 2.2 AA, screen readers, Safari/Firefox, physical devices, 200% zoom, Redis/Compose, production TLS/SMTP, external providers, backups/restores, refresh concurrency and private future-product authorization remain unverified. No full existing-browser-suite or production-load test claim is made. Search tests do not exist because search is not implemented.

Phase 1 cannot be accepted as complete until the owner approves and the new design/nav/search scope is implemented and tested.

## Historical Phase 0 — 16 December 2026

Current-run evidence only; historical reports are not substituted for tests run today.

| Check actually run | Result |
| --- | --- |
| npm.cmd run check | PASS: ESLint, TypeScript, 25 tests across 3 unit/route files, credential-pattern scan |
| Credential-pattern scan within check | 706 files, zero findings; limited patterns, not a full secret/history guarantee |
| npm.cmd audit --audit-level=high | Initial sandbox registry request failed; rerun with network permission passed, zero reported vulnerabilities |
| npx.cmd playwright test tests/e2e/navigation.spec.ts tests/e2e/home-artwork.spec.ts --workers=2 --timeout=60000 | 8 passed, 1 failed; not an all-clear |
| Failed test | tests/e2e/navigation.spec.ts:32: expected exact height 726, observed 725.9999771118164 at 360px |
| UI sampling | Six states, HTTP 200, no horizontal overflow/page exceptions/failed requests/HTTP errors in those sampled UI states |
| Missing account/app routes | /login, /register, /forgot-password, /reset-password, /verify-email, /dashboard, /api/v1/auth/me all 404 |
| Headers | Local CSP/nonces, nosniff, frame denial, referrer/permissions/COOP, no-store and nonproduction noindex observed |
| Git history | Unavailable: no Git repository |

The browser failure is a fractional-pixel exact-equality assertion, not evidence of visible overflow or broken focus. It remains recorded rather than changing tests during discovery. After approval, wait for reveal animation and use a small explicit layout tolerance; retain real overflow/focus assertions. No rerun has been used to erase this failure.

Final screenshots were captured after image/font decoding: phase0/home-desktop.png, home-tablet.png, home-phone.png, home-ar-phone.png, pbx-desktop.png, contact-phone.png. Browser evidence: phase0/browser-evidence.json. The localhost process was already running and was not restarted. Production build and the full browser suite were not rerun in Phase 0; recent historical builds are documented elsewhere.

Unverified/not implemented: real registration/login/logout/MFA, email verification/recovery, session expiry, two-tenant isolation, RBAC, database policies/migrations, PBX registration/routing/audio, CDR/recordings, payments, WebSockets, backups/restores, provider delivery, Safari, physical devices, screen readers, hosting/TLS/DNS. No destructive, load, production-call or real-message tests were run.
