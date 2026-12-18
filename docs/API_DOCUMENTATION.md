# API documentation

## Implemented Phase 1 contracts — 17 December 2026

Next.js BFF, same origin with no-store responses:

| Method/path | Actual behavior |
|---|---|
| GET /api/v1/auth/login | Fixed OIDC flow; allowlisted locale and login/register/recover intent; rate-limited |
| GET /api/v1/auth/callback | Single-use state/nonce/PKCE code exchange; trusted verified identity; recovery intent never creates app session |
| POST /api/v1/auth/logout | Exact origin/host + session + CSRF, invalidate/revoke and provider logout |
| GET /api/v1/auth/me | Safe user/membership profile; anonymous/expired 401; no provider tokens |
| POST /api/v1/auth/tenant | Validated membership selection and session/CSRF rotation |
| POST /api/v1/onboarding/company | Verified session, strict allowed fields, idempotent company/owner transaction |
| POST /api/v1/company | Current server-selected tenant company-name update; role/CSRF/origin enforced |
| GET /api/v1/health/ready | Checks session storage, identity discovery and core API readiness; generic status only |

NestJS private API on configured loopback interface: GET /v1/health/live and /ready; authenticated GET /v1/auth/me; POST /v1/onboarding/company; GET/PATCH /v1/tenants/:id; GET /v1/tenants/:id/audit-logs?limit=1..100. Protected operations require validated RS256 issuer/audience/expiry, active verified identity and permission/membership; no CORS wildcard. Unknown tenant/forbidden resource returns 404, invalid body 400, invalid/missing auth 401, rate limit 429 with Retry-After. Internal errors are generic 503. JSON bound 12KB; BFF forms bound 8KB with read timeout. No DELETE/export/product resource endpoints exist.

Company creation fields: companyName (2–160), valid country code, E.164 phone, valid timeZone, consent=true. Updates allow only companyName. Roles/owner/tenant assignment are never mass assigned. BFF mutations accept only application/x-www-form-urlencoded, exact configured origin/host and CSRF; types/size failures return 415/413. A bad company form redirects with a generic details error; successful form writes redirect with 303.

Public /api/contact and /api/health remain as previously implemented. Global search API/routes are specified but not implemented. OpenAPI/Swagger publication and schema-driven contract validation remain pending; this inventory is not a claim that Swagger exists. See SEARCH_SPECIFICATION.md and PHASE1_STATUS.md.

## Historical Phase 0 inventory and proposal

## Existing, inspected

| Endpoint | Behavior |
| --- | --- |
| GET /api/health | 200 {status:ok}; process liveness only, not database/PBX readiness |
| POST /api/contact | Same-origin JSON email enquiry; strict Zod schema, 12,288-byte bound, timeouts, trusted-proxy handling, distributed IP/email limits, Turnstile hostname/action checks, fixed Resend destination |

Contact responses include 400/403/413/415/429/503 and generic messages. Missing integration configuration fails closed; the local form was visibly disabled. Provider-success tests use mocks. Do not submit real personal data to verify it.

## Proposed Phase 1; all unavailable today

- GET /api/v1/auth/login: begin OIDC authorization; validated local return destination.
- GET /api/v1/auth/callback: single-use state/nonce/PKCE validation and server-only exchange; rotate session.
- POST /api/v1/auth/logout: CSRF-protected session invalidation and standard provider logout.
- GET /api/v1/auth/me: 401 anonymously; only the session's safe profile and verified memberships when authenticated.
- POST /api/v1/onboarding/company: verified identity + trusted onboarding context; strict allowed business fields; idempotent tenant/owner provisioning.
- GET /api/v1/tenants/current and GET /api/v1/audit-logs: tenant/membership/permission checks, safe pagination, redacted response fields.
- GET /api/v1/health/live and /ready: separate liveness/readiness; readiness reflects required dependencies without disclosing credentials.

Keycloak handles register/verify-email/forgot-password/reset-password/MFA through branded identity flows; /login and /register in Next.js are first-party entry routes. Do not invent password-processing REST endpoints or use a password grant to imitate a local login. Exact credential-screen location is included in Phase 1 approval. API service routes remain private behind the BFF or require validated identity/audience at every ingress.

Add OpenAPI contracts in services/platform-api, request correlation IDs, explicit methods, bounded bodies/queries/timeouts, consistent safe errors and 401/403/404 semantics. No client-supplied tenant context or roles. Do not return PBX credentials, access/refresh tokens, stack traces or payment secrets. No browser REST endpoint carries SIP/RTP media. PBX/billing/WebSocket APIs remain later-phase work.
