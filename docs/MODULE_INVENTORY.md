# Module inventory

## Current Phase 1 — 17 December 2026

The old missing-auth inventory below is historical. Implemented: English/Arabic login, registration entry/company onboarding, forgot/reset password, verification and unauthorized pages; protected company dashboard; Keycloak email/password/MFA/recovery; NestJS identity/company/membership/audit API; real PostgreSQL migration and forced RLS; encrypted BFF sessions and role-based updates. Actual roles: company_owner, company_admin and read_only_auditor. Other roles remain roadmap entries, not functioning dashboards.

The four existing public solution pages/tools/media remain present. Company dashboard calls/extension metrics explicitly show disconnected/unavailable, not live counts. Public contact email delivery is unverified and fails closed without provider configuration.

Pending Phase 1: MYRLINK branding rollout, approved design tokens/components, professional login/register/theme refinement, enterprise navbar, actual public search and content refinement. The new spec supersedes the earlier restriction keeping About only in the footer. Existing route slugs are preserved. Files in public/brand still contain Gulf Support branding; MYRLINK logo asset not found. Review design-proposal.html before implementation.

No functional PBX/extensions/SIP/CDR/recordings, private CCTV/video, customer invoicing/ZATCA, project portal, billing/entitlements, private search, notifications, user-management UI or production orchestration exists. No real calling, camera connectivity or compliance has been verified. Scope boundaries are in PRODUCT_SPECIFICATION.md and DEVELOPMENT_ROADMAP.md.

The invoicing marketing page describes multi-tenant workspaces, production-readiness criteria and the planned ZATCA Phase 2/FATOORA workflow. These are roadmap statements only: tenant isolation, production controls, FATOORA integration and ZATCA verification are not implemented or verified.

## Historical Phase 0 inventory

## Existing implementation

| Module/routes | Source | Actual state |
| --- | --- | --- |
| / and /ar | components/HomePage.tsx, HomeHeroArtwork.tsx | Public marketing hero and original artwork; hover motion |
| /ip-pbx, /ip-cctv, /custom-software, /invoicing-system and Arabic variants | components/ProductPage.tsx, ProductExperience.tsx, content/products*.ts | Product content and fixed local media, not SaaS resources |
| IVR demo/deployment visualization | CallRoutingDemo.tsx, DeploymentGuide.tsx | Local illustrative state; no calls or PBX administration |
| Storage/brief/roadmap tools | StorageCalculator.tsx, ProjectBriefBuilder.tsx, InvoiceRoadmap.tsx, lib/planning.ts | Bounded planning tools; not measured usage or financial transactions |
| /about, /contact and Arabic variants | app/about, app/contact, app/ar/[[...path]] | Informational pages and guarded enquiry form |
| /privacy-policy, /terms, /cookie-policy, /thank-you | LegalPage.tsx, content/legal*.ts, app route wrappers | Public drafts/status pages; Thank-you not a verified email-delivery receipt |
| Public API | app/api/contact/route.ts, app/api/health/route.ts | Email workflow and process health only |
| /og/[slug], sitemap, robots, manifest | app route utilities, lib/seo.ts, lib/schema.ts | Metadata and generated social images |
| Navigation/theme/locale | Chrome.tsx, HeaderNav.tsx, MobileNav.tsx, Preferences.tsx, lib/navigation.ts | Fixed internal links, preference cookies; no account sessions |

Public navigation names are Sawt Cloud, CCTV Security Solution, Software Solution and Fatoora System. Product route slugs are unchanged. About and Our approach are in the footer. Do not rename these routes during SaaS work.

## Missing protected application

No implementations were found for login/register/recovery/verification, dashboard, companies, branches, users, departments, roles, extensions, endpoints, trunks, phone numbers, inbound/outbound routes, IVR configuration, ring groups, queues, agents, wallboard, live calls, history, recordings, voicemail, reports, subscriptions/billing, notifications, integrations, audit logs, system health or settings.

## Proposed logical boundaries

Start with three application-facing boundaries: Next.js UI/BFF, the identity provider and one modular platform API. Inside the API, isolate identity linkage/onboarding, organization/membership, permissions and audit modules. Later add PBX configuration/extensions/endpoints, provider/trunks/numbers, routing/IVR, queues/agents, CDR/reporting, recording metadata, billing/subscriptions, integrations/notifications and operations. These are ownership boundaries, not a promise of fourteen deployments.

Telephony signaling/media and private recording storage are separate infrastructure boundaries. Browser requests must never reach privileged PBX interfaces. A gateway and event broker are later additions; use validated versioned events, idempotency/outbox and dead-letter handling when asynchronous work is actually introduced.
