# Architecture and implementation plan

The redesigned Next.js preview now serves localhost:3000. Public search derives its catalogue from static published content. It reuses the existing rate limit store and does not query company, identity or session records. Keycloak, NestJS, PostgreSQL and the existing authentication contracts remain the application foundation.

## Current implemented architecture — 17 December 2026

MYRLINK is now the owner-approved multi-solution product identity. The historical discovery below predates the implemented Phase 1 foundation. Current runtime: existing Next.js UI/BFF -> Keycloak confidential OIDC -> NestJS modular platform API -> PostgreSQL. Keycloak owns a separate identity database/role. Browser tokens are opaque session IDs; provider tokens remain encrypted server-side. Actual local tests use an explicitly configured development-only PostgreSQL session store; Redis support/Compose are implemented but not executed locally.

NestJS currently owns identity linkage, company onboarding, memberships/permissions, company settings and audit reads. RLS is forced on private entity tables and runtime DB roles have no bypass/ownership. The small security-definer bootstrap boundary deliberately has BYPASSRLS and only narrowly granted functions; it is NOLOGIN and inaccessible to browsers. This is one modular API, not multiple independent domain deployments. Public contact remains a separate existing Next.js integration.

Live isolated review runs on localhost:3100; the existing localhost:3000 process was preserved and its homepage inspected. Private local API is 127.0.0.1:4100, Keycloak localhost:8080, PostgreSQL loopback:55432 and Mailpit loopback:8025. No deployment occurred. Existing realm/client/database names remain stable identifiers until an explicit migration is needed; a visual MYRLINK rebrand must not recreate identity accounts.

Proposed shared logical domains: identity, tenant/organization, entitlements, search, subscriptions, notifications and audit. Product domains: PBX/configuration/extensions/SIP/routing/contact-centre/CDR/recordings; authorized CCTV management; software projects; digital invoicing and approved ZATCA integration. These are future ownership boundaries, not instantiated services. No RabbitMQ, Kong, Asterisk, Kamailio/SBC, authenticated WebSocket, S3, Kubernetes or monitoring deployment was found or introduced. Add infrastructure only for concrete approved functionality.

DESIGN_SYSTEM.md and SEARCH_SPECIFICATION.md describe proposed Phase 1 additions awaiting visual approval. Product tables/integrations remain later phases. PRODUCT_SPECIFICATION.md is the updated product scope; historical no-auth statements below are retained as discovery history only.

## Current discovery and proposed SaaS extension — 16 December 2026

The historical plan below describes the original marketing scaffold. The current brand is Gulf Support Contracting Est. Phase 0 confirmed a Next.js marketing site with contact/health endpoints, not an authenticated SaaS platform. No database, tenant schema, identity provider or PBX engine is implemented. See PROJECT_AUDIT.md for the verified baseline.

Proposed after approval:

```mermaid
flowchart LR
    B[Browser] --> N[Existing Next.js public UI and new app/BFF]
    B -->|OIDC redirect, branded credential screens| I[Keycloak]
    N -->|Server-only code exchange| I
    N -->|Validated identity and selected membership| A[NestJS modular platform API]
    N --> R[Redis: server sessions and bounded limits]
    A --> P[(PostgreSQL: organization, RBAC, audit)]
    I --> D[(Separate identity database and role)]
    A -. Phase 2 approved provisioning .-> T[Private telephony adapter]
    T -. private control network .-> X[Asterisk / SBC]
    X -. SIP and RTP, separate from REST .-> O[Authorized licensed operator]
```

Use authorization-code OIDC with PKCE/state/nonce, fixed callback/logout destinations, server-only token handling and an opaque Secure/HttpOnly/SameSite browser session. A maintained OIDC client must be selected and version/audit compatibility checked during Phase 1; do not hand-roll protocol validation. Keycloak documents its discovery, authorization, token and logout endpoints at https://www.keycloak.org/securing-apps/oidc-layers.

The API resolves tenant context from authenticated membership, never an untrusted header/body tenant_id. Enforce resource authorization in handlers/services/data access; middleware is not the security boundary. PostgreSQL policies are an additional layer: non-owner application roles without BYPASSRLS, transaction-scoped tenant context, WITH CHECK policies and pool-reset tests. PostgreSQL owners/superusers can bypass RLS: https://www.postgresql.org/docs/current/ddl-rowsecurity.html.

Phase 1 starts no real calling, billing, recording download or public PBX administration. Its dashboard must show disconnected/not configured states. Reassess security categories currently marked N/A before enabling new boundaries. Full file plan and acceptance gates: DEVELOPMENT_ROADMAP.md.

## Historical marketing scaffold plan

Next.js App Router, strict TypeScript, Tailwind, Node 24. Server-rendered public marketing pages for four products. No accounts, administration, database, uploads, payments or AI integrations. Brand inferred from the workspace: MyrLink; pending confirmation.

Browser → same-origin POST /api/contact → bounded JSON parsing → strict validation → trusted origin → distributed per-IP and per-email limits → Turnstile verification → plain-text email provider. No lead database. Missing provider configuration fails closed with 503; no simulated successful submissions.

Trust boundaries: browser input is untrusted; host and forwarded headers are untrusted except on an explicitly configured hosting provider; email, Redis and Turnstile are external processors. Only server configuration selects outbound destinations. Public invoicing links require HTTPS and a separately configured exact hostname allowlist.

Per-request CSP nonces require dynamic HTML rendering. Security headers apply globally; CSP is set by proxy and forwarded to Next's renderer. No shared caching of nonce-bearing HTML. Analytics, when configured, loads only after explicit consent.

Phases: (0) source references and 30-category plan; (1) scaffold/configuration/SEO; (2) home then product pages then company/legal pages with feature review; (3) bounded email forms and consent; (4) type/lint/unit/browser/build verification; (5) evidence-based security report; (6) readiness checklist and deployment instructions. Deployment remains a separate user-authorized action.

Unconfirmed data: registered company identity, real production domain, contacts/address, offered hardware and capacities, certifications, team, support terms, contractual/legal policy, invoicing destination and launch availability. Use typed TODO fields; never invent these facts.
