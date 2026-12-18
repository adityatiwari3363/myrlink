# Development roadmap

The owner approved the enterprise redesign, and Phase 1 frontend implementation now runs locally. See PHASE1_STATUS.md for the current acceptance state. The implementation did not start any Phase 2 modules.

## Updated owner scope — 17 December 2026

The old Phase 1 plan below was approved and its authentication foundation implemented. The new owner documents supersede earlier branding/IPBX-only scope: MYRLINK covers four solution domains. Preserve the current foundation; do not rebuild the app or change protocols for visuals.

1. **Phase 1, current:** verify authentication lifecycle, MFA preservation, tenant/RLS security; inspect Avaya; propose centralized original design; obtain the explicitly required visual approval; then refine Login/Register/Keycloak/dashboard and public pages, apply MYRLINK identity, enterprise navbar, functional public search, four solution sections and responsive English/Arabic. Finish documentation, regression/security/accessibility checks and actual diff review. Not complete until pending design/search work passes.
2. **Phase 2, approval required:** core IPPBX modules: configuration, extensions/endpoints, SIP/operator integration, routing/IVR and their permissions/tests. Keep PBX control private and never imply working calls before real integration verification.
3. **Phase 3:** contact centre, CDR/recordings/reports and advanced telephony, subject to licenses, privacy and operator authorization.
4. **Phase 4:** separate Digital Invoicing product and approved ZATCA integration. Verify official requirements when implementing; no current certification/compliance claim.
5. **Phase 5:** authorized CCTV/device integration, permissions and recording-retention controls.
6. **Phase 6:** custom software client portal/projects/support workflows.
7. **Phase 7:** shared subscriptions, server-side entitlements, notifications, advanced reporting and production readiness.

No later phase, deployment or external messages are authorized by this plan. Logical future service boundaries do not justify creating all services/infrastructure now. Phase 1 next decision: approve DESIGN_SYSTEM.md / UI_UX_SPECIFICATION.md and the original design-proposal.html specimen. Search contract is in SEARCH_SPECIFICATION.md. Legal company data, MYRLINK logo assets, production provider configuration and external integration credentials remain operator inputs, not facts to invent.

## Historical approved authentication foundation plan

Phase 0 is complete. This document proposes work; none of Phase 1 has been implemented. Preserve the public site, existing brand, fonts, theme, Arabic support, product routes, artwork, navigation and contact protections.

## Phase 1 decision and boundaries

Recommended foundation: existing Next.js UI plus a server BFF; one NestJS platform API with internal domain modules; PostgreSQL for tenant/membership/audit data; Keycloak for identity; Redis for sessions/limits; a local-only SMTP sink for development verification/recovery. No real outbound email or calling is required for local tests. Keep the identity database and application database ownership separate.

Use a maintained OIDC client with authorization code + PKCE, not a hand-built password/token implementation. Keycloak owns email/password, show/hide, verification, recovery, MFA and login brute-force controls. A branded Keycloak theme must match Gulf Support and English/Arabic/RTL. Next /login and /register are entry/onboarding routes, with /forgot-password, /reset-password, /verify-email, /unauthorized and session-expired UX guiding the supported provider flows.

**Explicit UI tradeoff for approval:** passwords are entered on branded identity-provider screens, not collected by a custom Next.js form. Business details (full/company name, country, E.164 phone, accepted policy version) belong to a validated onboarding workflow. Default country Saudi Arabia, allow international countries; no invented tax/compliance rules. If same-origin custom password forms are mandatory, first choose an established authentication library alternative and revise this boundary; do not fall back to Keycloak password grant.

Do not add Kong, RabbitMQ, Kubernetes, object storage, SBC or Asterisk in Phase 1. Prepare interfaces for later extraction without deploying fourteen empty services. Select compatible pinned versions and audit new packages during implementation; no versions are assumed verified by this planning document.

## Concrete work packages and affected files

| Order | Work | Proposed paths |
| --- | --- | --- |
| 1 | Preserve baseline, add focused auth/application shell using existing design tokens; keep all public URLs/styles | app/layout.tsx; new components/auth/* and components/application/*; minimal shell-specific CSS |
| 2 | Auth entry/recovery/verification/unauthorized pages; Arabic counterparts and safe language switching | app/(auth)/login, register, forgot-password, reset-password, verify-email, unauthorized; corresponding Arabic leaf routes; lib/i18n.ts with separate private/auth route allowlists |
| 3 | OIDC login/callback/logout/session BFF; strict return-URL allowlist, state/nonce/PKCE, opaque server session, expiry/revocation | app/api/v1/auth/*; new lib/auth/*; server-only session store |
| 4 | One modular API: authenticated context, membership lookup, deny-by-default permissions, DTO/schema validation, generic errors, correlation IDs, bounded requests | services/platform-api/src/{identity,organizations,authorization,audit,health}; service manifest/lockfile |
| 5 | Versioned schema, least-privilege roles, tenant policies, idempotent onboarding and real DB isolation tests | services/platform-api/migrations/*; data-access modules; tests/integration/* |
| 6 | Dashboard guarded at render and API/data access; show disconnected PBX and unavailable metrics rather than zeros/mock live calls | app/(application)/dashboard; Arabic counterpart; components/application/* |
| 7 | Local infrastructure and branded identity theme; no production accounts or committed credentials | infra/compose.yaml; infra/keycloak/*; infra/dev-mail/*; service Dockerfile; sanitized .env.example additions |
| 8 | New auth/tenant/security tests and existing regression baseline | tests/e2e/auth*; service tests; existing navigation pixel-tolerance test adjustment |
| 9 | Documentation, minimal CI additions, repeat 30-category review and acceptance report | .github/workflows/ci.yml; package scripts only as needed; docs listed in PROJECT_AUDIT.md; docs/security/SECURITY-PLAN.md updated for new applicable categories |

Route locations may use groups to organize code, but must not move/rebuild public pages unnecessarily. Localized auth leaves must take precedence over the existing Arabic catch-all. Do not add private routes to sitemap or use robots as authorization. Public preference cookies must never be accepted as identity/session evidence.

## Required Phase 1 security behavior

- Fixed server-side issuer/client/callback configuration; trusted discovery destinations; validation of signature, issuer, audience, expiry, state and nonce through the chosen maintained library. Access/refresh tokens never reach localStorage or public JSON.
- HttpOnly, Secure on HTTPS, bounded SameSite session cookies; server session rotation after login/elevation; TTL, logout/recovery invalidation; CSRF/origin checks on session mutations. Standard OIDC callbacks use validated state, not a naive same-origin POST check.
- Verified email and trusted onboarding context before tenant ownership. Atomic application transaction plus retryable identity reconciliation. Public registration never assigns platform roles; unknown/protected input fields rejected.
- One tenant context from server membership, explicit permissions on every operation, pooled DB tenant-context isolation, RLS without owner/BYPASSRLS shortcuts and cross-tenant foreign-key protection. Tenant identifiers from URLs are inputs requiring authorization.
- Provider/app login and recovery throttling, bounded work, generic anti-enumeration messages, privileged-admin MFA and audited administration. No hardcoded production accounts.
- Non-sensitive audit logs and explicit dependency readiness. PBX/recording/billing controls remain inaccessible until their own phases and tests.

## Acceptance gate before Phase 2

Real local identity and database flows must pass registration, verification, login, logout, recovery, expired/replayed token, session expiry/invalidation and MFA checks. Two synthetic tenants/roles must demonstrate anonymous denial, cross-tenant read/write/delete/export denial, forbidden role escalation and legitimate owner access against the actual API and PostgreSQL. Repeat checks without UI navigation, by direct API requests. Verify removal of ownership/permission checks makes regression tests fail, then restore them.

Run current lint/type/unit/secret/dependency checks, new integration tests, responsive English/Arabic auth/dashboard browser tests and a fresh build. Never report provider mocks as verified real identity/database isolation. Keep telephony indicators disconnected and explicitly mark physical PBX/operator/audio tests Unverified. Report actual changes, migrations, dependencies, test results and manual requirements before asking to advance.

## Subsequent phases

2. Core PBX configuration: extensions/endpoints, numbering, trunks/DIDs, routes, IVR, business hours/holidays, ring groups, voicemail. Private adapter and validated intents, quotas, encrypted SIP secrets; real calling disabled until authorized operator configuration.
3. Queues/agents, scoped live events, wallboard, CDR, private recording metadata/access/retention, reports. Authenticated WebSockets and channel authorization, short-lived signed downloads, no sample metrics presented as live data.
4. Subscription entitlements, server-calculated billing, verified sandbox provider events/idempotency, notifications, tenant timezone/country/currency/localization. Independent Saudi privacy/telecom/tax review before compliance claims.
5. Approved telephony/vendor/CRM/webhook integrations, tested individually; add broker/outbox/idempotent consumers/DLQ when work becomes asynchronous. No universal compatibility claims.
6. Full feature-specific security hardening, two-tenant regression, diff review, approved operational testing and independent unresolved checks.
7. Deployment preparation, backups/restores, monitoring, runbooks and capacity testing. Publishing requires separate explicit approval; 6,000 extensions remains an unverified planning target.
