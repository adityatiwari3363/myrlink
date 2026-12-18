# Security plan

## Current Phase 1 mapping — 17 December 2026

This section supersedes the historical public-only applicability table below. Authentication/database work was explicitly approved by the owner. The new scope adds MYRLINK multi-solution branding, public search and enterprise UI. Substantial design implementation awaits the owner's Stage 5 approval. Both security source documents have been reread; they are defensive guidance, never authorization for deployment, external messages or unrelated actions.

| # | Category | Current applicability, control and verification boundary |
|---|---|---|
| 1 | Broken access control | Applicable: BFF routes, server dashboard and NestJS identity/membership checks; real anonymous denial tested |
| 2 | IDOR/BOLA | Applicable: company/audit IDs checked by API permissions and DB RLS; two-tenant read/update/delete requests tested; no export route exists |
| 3 | Exposed keys | Applicable: server-only auth modules, encrypted session store, ignored local settings, scanner; history unavailable without Git |
| 4 | Price manipulation | N/A today: no price calculation or payment API; reassess invoicing/subscriptions |
| 5 | Negative quantity | N/A today: no financial/inventory quantities; planning tools remain bounded |
| 6 | Fake payment | N/A: no payment acceptance or fulfillment |
| 7 | Coupon/rewards | N/A: no redemption functionality |
| 8 | Privilege escalation | Applicable: strict allowlists, trusted initial owner and explicit role permissions; role/owner/tenant injection tested |
| 9 | Auth/OTP bypass | Applicable: Keycloak verified email/mandatory TOTP, password-only reset flow, recovery callback cannot create session; real lifecycle tests |
| 10 | Prompt injection | N/A: no product AI integration; documents do not authorize tool actions |
| 11 | XSS | Applicable: React escaping, safe JSON-LD and nonce CSP; future search highlights must be text fragments |
| 12 | Malicious uploads | N/A: no user uploads; static local media only |
| 13 | Environment exposure | Applicable: .env.example only public placeholders, ignored secrets and bundle checks; Git history unverified |
| 14 | SQL injection | Applicable: parameterized pg queries, strict Zod schemas, least-privilege roles; SQL-shaped IDs rejected |
| 15 | JWT | Applicable: openid-client OIDC and jose RS256 issuer/audience/signature/expiry checks plus introspection; malformed tokens tested |
| 16 | Limits/DoS | Applicable: distributed auth/API counters, bounded forms/body, timeouts, provider lockouts; production ingress and real Redis path unverified |
| 17 | RLS bypass | Applicable: migration 001, FORCE RLS, non-owner runtime roles, transaction-local context; real SQL and rollback-only RLS mutation test |
| 18 | Predictable tokens | Applicable: crypto random sessions/CSRF/flows, provider action tokens, single-use callback record |
| 19 | CSRF | Applicable: exact Origin/Host and timing-safe CSRF checks on POST; wrong origin/missing token return 403; OIDC state protects callback |
| 20 | CORS | Applicable: no wildcard/credentialed cross-origin API; server-to-server auth only; hostile origin tested |
| 21 | SSRF | Applicable: fixed configured identity/API/provider destinations, same-origin discovery metadata validation; no request-selected fetch host |
| 22 | Sessions | Applicable: encrypted server records, opaque HttpOnly/Lax cookies, Secure HTTPS production, absolute TTL/rotation/logout/introspection; lifecycle tests |
| 23 | OAuth/SSO | Applicable: confidential authorization-code client, PKCE/state/nonce, fixed callbacks, validated claims; code replay fails |
| 24 | Prototype pollution | Applicable: strict schemas and explicit field mapping; no recursive merge of user data |
| 25 | ReDoS | Applicable: short bounded fields, simple patterns and body limits; no user-supplied regex |
| 26 | WebSocket hijacking | N/A: no authenticated product WebSockets yet |
| 27 | SSTI | Applicable: React escaping/provider templates and fixed plain-text contact mail; no execution of user templates |
| 28 | Dependencies | Applicable: pinned frontend/service lockfiles; both npm audits passed with zero advisories on 17 December; CI service integration still pending |
| 29 | Mass assignment | Applicable: form/API field allowlists, protected role/owner/tenant rejection; real injection tests |
| 30 | Misconfiguration | Applicable: loopback services, safe errors, CSP exact logout destination, liveness/readiness; production TLS/SMTP/Redis/backups unverified |

Search review before implementation: categories 1/2/3/11/13/14/16/17/19/20/21/24/25/28/29/30. Use a separately privileged published-public-content index, bounded parameterized queries, escaped highlights and real tests proving private company/auth/audit content is absent. Do not add private search without resource permissions and RLS. See SEARCH_SPECIFICATION.md.

IP-PBX proposal web reference and sample dashboard (18 December 2026): the owner explicitly requested the supplied 19-page PDF and its graphics be displayed on the public IP-PBX page. The document is served as a fixed, first-party static PDF (no user upload or runtime URL fetch); its embedded sample metrics remain labelled illustrative. The React preview uses fixed sample content and bounded 50–6,000 extension / 10–15% concurrency controls; its bandwidth estimate is client-side only and creates no API or account data. Review categories 3/11/12/13/21/28/30: no secrets, raw HTML, upload handler, external fetch or new dependency; category 12 remains N/A because the PDF is a fixed static asset. CSP allows same-origin frames for the page; the exact static proposal path overrides the general DENY / frame-ancestors policy to SAMEORIGIN / self so the PDF viewer can render. Keep live PBX telemetry unimplemented until an authenticated, tenant-scoped data feed and authorization contract exist. Browser rendering and production headers remain unverified.

Current results, findings and remaining gates are in ../PHASE1_STATUS.md, ../AUTHENTICATION_SPECIFICATION.md, ../TEST_REPORT.md and ../SECURITY_AUDIT.md. Local checks are not security certification or production verification.

## Historical marketing-only plan

IP-PBX workflow video (16 December 2026): original offline canvas recordings add only fixed local English/Arabic media, posters and captions. No live calling, customer records, uploads, external fetch origin or new dependency is introduced. Review public-page categories 3/11/12/13/18/21/28/30; uploads remain Not Applicable and hosted/provider checks remain Unverified.

Read both source references in this folder in full before implementation. This is a new empty workspace: no existing vulnerabilities or Git history are presumed. Reassess every N/A category whenever relevant functionality is added. Status below is planned applicability, not a test result.

| #   | Category                  | Applicability and implementation location                                                                               |
| --- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 1   | Broken access control     | Applicable: public-only routes; lib/security.ts, app/api/contact/route.ts. No private resources.                        |
| 2   | IDOR / BOLA               | Not Applicable: no user-owned resources or identifiers.                                                                 |
| 3   | Exposed API keys          | Applicable: server-only integration modules, .gitignore, CI secret scanning.                                            |
| 4   | Price manipulation        | Not Applicable: no checkout or prices calculated here.                                                                  |
| 5   | Negative quantity         | Not Applicable: no orders/inventory; all form lengths bounded separately.                                               |
| 6   | Fake payment              | Not Applicable: external invoicing link, no payment status here.                                                        |
| 7   | Coupon/reward abuse       | Not Applicable: no redemption functionality.                                                                            |
| 8   | Privilege escalation      | Not Applicable: no roles/accounts/admin.                                                                                |
| 9   | Authentication/OTP bypass | Not Applicable: no authentication.                                                                                      |
| 10  | Prompt injection          | Not Applicable: no AI integration.                                                                                      |
| 11  | XSS                       | Applicable: React output encoding, components/JsonLd.tsx, lib/schema.ts, proxy.ts nonce CSP.                            |
| 12  | Malicious file upload     | Not Applicable: no uploads; static downloads only.                                                                      |
| 13  | Environment exposure      | Applicable: .env.example, server modules, scanner and CI. History scan Unverified until Git exists.                     |
| 14  | SQL/NoSQL injection       | Not Applicable: no database or query strings. Redis commands constructed from fixed commands.                           |
| 15  | JWT vulnerabilities       | Not Applicable: no JWT.                                                                                                 |
| 16  | Rate limit/DoS            | Applicable: lib/rateLimit.ts, bounded body reader, provider timeouts. Production proxy configuration Unverified.        |
| 17  | RLS bypass                | Not Applicable: no Supabase or lead database.                                                                           |
| 18  | Predictable tokens        | Applicable: CSP nonces use crypto.randomBytes; no security links/tokens.                                                |
| 19  | CSRF                      | Applicable: exact origin and host validation on POST contact API.                                                       |
| 20  | CORS                      | Applicable: same-origin only; no credentialed/wildcard CORS.                                                            |
| 21  | SSRF                      | Applicable: fixed outbound provider endpoints, validated Redis origin, no user-controlled fetch URLs; lib/redirects.ts. |
| 22  | Session management        | Not Applicable: no sessions or authentication cookies.                                                                  |
| 23  | OAuth/SSO                 | Not Applicable: no identity integration.                                                                                |
| 24  | Prototype pollution       | Applicable: strict zod output, no recursive input merges; lib/validation.ts.                                            |
| 25  | ReDoS                     | Applicable: bounded fields before simple regex; lib/validation.ts.                                                      |
| 26  | WebSocket hijacking       | Not Applicable: no WebSockets.                                                                                          |
| 27  | SSTI                      | Applicable: fixed plain-text email construction; app/api/contact/route.ts.                                              |
| 28  | Dependencies              | Applicable: pinned package.json, lockfile, npm audit, Dependabot, CI.                                                   |
| 29  | Mass assignment           | Applicable: strict schema rejects unknown fields; lib/validation.ts.                                                    |
| 30  | Misconfiguration          | Applicable: next.config.ts, proxy.ts, error boundaries, robots, deployment guide. Hosted TLS/DNS Unverified.            |

Feature reviews: public pages check 3,11,13,18,21,28,30; forms check 1,3,11,13,16,19,20,21,24,25,27,29,30. Use the matching source audit prompts after each feature. Findings and actual verification belong in SECURITY-REPORT.md.

Distinct-page interaction review: IP-PBX simulation is local state, CCTV arithmetic is bounded, software/recording plans are parsed from short fixed-format option identifiers, and form submission retains the existing strict server schema and protections. Invoicing roadmap is labelled planned with no checkout or financial transaction. No new trust boundary to a database, camera, telephone carrier or external service. Review 11/16/19/20/21/24/25/29/30; keep provider/hosting checks Unverified. The header/navigation implementation is unchanged.

Reference-style bilingual/media update: fixed Arabic routes, original static concept videos and first-party theme/language preference cookies add no accounts, authorization state or upload endpoints. Category 12 remains N/A for uploads; static media is fixed-path public content. Category 22 remains N/A for authentication sessions; preference cookie enums are validated and use SameSite=Lax/Secure on HTTPS. Assess XSS, secret exposure, safe route selection and local media handling for this change. See docs/EXPERIENCE-VERIFICATION.md and docs/REFERENCE-AND-MEDIA.md.

## Responsive navigation update — 15 December 2026

Desktop and mobile navigation now use lib/navigation.ts for the same fixed, localized product/company/contact destinations. The mobile drawer is a native modal dialog with background isolation, explicit keyboard wrapping, Escape/close/backdrop dismissal, scroll locking and desktop-resize cleanup. Browser state affects presentation only. No new API, user-supplied URL, raw HTML, dependency, account or external service is added. Review categories 3/11/13/18/21/28/30 using the public-page audit prompts; production/provider/history checks retain their existing Unverified status.
