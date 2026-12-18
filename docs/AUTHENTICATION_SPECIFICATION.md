# Authentication implementation and boundaries

The public header now links directly to Login and Register in both locales. Account entry pages and the local Keycloak screens share the MYRLINK palette and local fonts. The existing realm, clients, sessions, MFA and tenant policies are retained. The live acceptance preview uses the already allowlisted localhost:3000 callback.

Current implementation inspected and locally tested on 17 December 2026. Visual redesign remains pending. Next.js/React/TypeScript, NestJS, PostgreSQL and Keycloak are retained.

Browser -> Next.js login route -> Keycloak authorization-code flow with PKCE S256/state/nonce -> fixed BFF callback -> validated identity -> private NestJS API -> verified email/introspection -> application user linkage. The opaque HttpOnly session cookie is not an access token. Access/refresh/ID tokens stay in encrypted server records and never in browser localStorage or public profile JSON.

## Registration and company onboarding

Keycloak owns personal identity, passwords, email verification, required authenticator enrollment and password requirements. The callback requires verified identity claims and successful API profile retrieval before issuing a session. Identity is keyed by issuer+subject, never matched by email alone. Public registration grants no platform or product privileges.

The application then asks for company name, country, international phone, timezone and Terms/Privacy acceptance. Origin/Host, CSRF, body/type limits and explicit field allowlists protect mutations. The API validates a strict Zod schema. A trusted security-definer provisioning function uses an advisory transaction lock and a unique onboarding record per user to atomically create company, initial owner membership and audit event. Retried or interrupted onboarding returns the original tenant. Identity creation is external; it is not falsely described as one distributed SQL transaction.

## Login, verification and recovery

Fresh login uses the normal password and existing authenticator. Default realm actions require verified email and TOTP enrollment. Provider brute-force protections and BFF start limits apply. Credential errors are generic. Email verification and recovery use provider-managed expiring action tokens. Local emails go only to the synthetic Mailpit sink, which does not prove production deliverability.

The custom gulf-password-recovery flow contains choose-user, reset-email and reset-password executions. It excludes reset-OTP. Recovery callback intent revokes the temporary refresh token and returns to /login?recovered=1 without creating an app session. The user must complete normal password plus existing MFA. Expired/reused reset links and unchanged authenticator credential identity are tested. Missing/lost authenticator recovery is intentionally not an automatic public bypass.

## Sessions and authorization

Session/flow identifiers use 32 random bytes. Store keys are SHA-256 hashes; values AES-256-GCM encrypted with fresh 12-byte nonces. Flow records expire after 15 minutes and are atomically consumed; app sessions have an absolute 30-minute expiry. Cookies are host-only, Path=/, HttpOnly, SameSite=Lax and Secure on HTTPS; production config requires HTTPS. Login, onboarding and tenant switching rotate session IDs and CSRF secrets. Logout removes the server record/cookie, revokes provider refresh credentials and uses the standard provider logout endpoint. Introspection makes revocation effective before the access JWT's natural expiry. Near-expiry access tokens refresh server-side.

Redis is the production session/limit backend. AUTH_STORE=postgres is an explicit development-only mode used for actual local tests; there is no outage fallback. Redis and Docker execution have not been verified on this machine. Parallel refresh requests can fail closed during single-use refresh rotation; retry UX/concurrency behavior requires additional testing before production.

The API verifies RS256 JWT signatures, exact issuer, audience gulf-platform and expiry, then requires active introspection, matching subject and verified email. Keycloak includes separate gulf-platform and gulf-web audience mappers plus the basic scope needed for subject claims. It does not trust browser roles. Backend membership/permission checks resolve company access, with transaction-local actor/tenant context and FORCE RLS as an additional layer. Runtime roles are not table owners, superusers or BYPASSRLS. Owner/admin may update company name; auditor may read only. All unknown/protected mutation fields are rejected. No public role-management endpoint exists.

Public contact integration remains separate. No telephony credentials, recordings, camera streams, invoicing data or payment status exist in these account APIs. Proposed additional roles and product entitlements require their own authorization implementation and tests.

## Actual evidence and outstanding work

tests/integration/phase1.mjs: anonymous denial and two complete real registrations. phase1-security.mjs: 14 checks including direct API, role injection, idempotency, runtime grants and cross-tenant SQL. Its final mutation check exercises removal of database RLS only; it does not mutate live API source. phase1-lifecycle.mjs: 11 checks covering wrong MFA, session rotation, callback replay, logout/revocation, recovery expiry/reuse, MFA preservation, renewed login, Arabic phone dashboard and session expiry. JSON reports under phase1/ are synthetic local evidence, not certification.

Production prerequisites: hardened Keycloak start mode, HTTPS, exact production callbacks, verified SMTP/TLS/delivery, secret manager/rotation, Redis failure/concurrency tests, external ingress limits, monitoring, backup/restore, retention/deletion policy, operational MFA recovery and independent review. Design approval and auth/theme refinement remain Phase 1 acceptance requirements.
