# Database schema

## Implemented Phase 1 — 17 December 2026

Actual versioned migration: services/platform-api/migrations/001_foundation.sql. Applied to real local PostgreSQL 18.7, with a schema_migrations ledger. No destructive migration or production database access occurred.

Tables: app_users (unique issuer/subject), tenants, tenant_memberships (tenant/user composite primary key), roles, permissions, role_permissions, onboarding_requests (user primary key and unique tenant), audit_logs, auth_records, auth_limits and api_limits. The last three hold bounded private store/rate data; auth_records values are encrypted by the BFF. Identity passwords/MFA live only in Keycloak's separate database.

app_users, tenants, tenant_memberships, onboarding_requests and audit_logs use ENABLE/FORCE RLS. Identity/membership reads restrict current_actor. Company read requires membership; update requires current_tenant and owner/admin membership, with a WITH CHECK constraint. Audit reads/writes require tenant membership; writes also bind actor and owner/admin. Onboarding has no runtime direct access. Runtime cannot insert/delete tenants or directly change memberships/roles. Auth store role can only access auth_records/auth_limits; API role owns neither tenant nor store tables. Shared role/permission dictionaries are read-only for runtime.

sync_identity and onboard_company have fixed search_path, no public EXECUTE, a dedicated NOLOGIN bootstrap owner and narrow runtime EXECUTE grants. The bootstrap owner intentionally bypasses RLS for verified server provisioning. SQL uses bound parameters. Actor/tenant settings are transaction-local and released connections retain no context. Direct runtime connection compromise is outside the browser trust boundary and requires credential rotation/incident response; RLS does not replace protection of server credentials.

Real tests exercised no-context denial, own/cross-tenant reads and updates, forbidden table grants, idempotent concurrent onboarding, auditor restrictions and a rollback-only RLS-removal mutation. Company/audit deletion and export APIs do not exist; requests cannot delete/export anything. Future tenant-owned resources need composite foreign keys and matching permissions/RLS before they are enabled.

Public search migration 002 is proposed, not created/applied. See SEARCH_SPECIFICATION.md. Financial/CCTV/PBX/project schemas remain planned. Retention/deletion, backup/restore and production database operation remain unverified.

## Historical proposed foundation

Phase 0 found no application database, ORM, SQL migrations or provisioning. The following is a reviewable Phase 1 design, not a deployed schema. PostgreSQL, a maintained parameterized driver and versioned SQL migrations are proposed. Do not create all PBX/billing tables at once.

| Entity | Minimum responsibility and constraints |
| --- | --- |
| app_users | UUID id; immutable identity issuer+subject UNIQUE; verified identity linkage; display name; UTC timestamps. Identity provider owns passwords/MFA/recovery. Email alone must not link accounts. |
| tenants | UUID id; company name; validated country/timezone; lifecycle status; UTC timestamps. No client-selected privileged owner. |
| tenant_memberships | tenant_id + user_id UNIQUE; membership status; explicit server-granted role assignments; foreign keys and tenant-scoped indexes. |
| roles/permissions/role_permissions | Explicit allowlisted permissions; platform-level grants separated from tenant roles. No public Super Admin assignment. |
| onboarding_requests | Unique idempotency key linked to verified identity; pending/provisioned/failed states; retries cannot create duplicate tenant/owner memberships. |
| audit_logs | Tenant, actor, action, resource, correlation id, timestamp and redacted metadata. No passwords, tokens or full request bodies. |

Company registration provisions tenant + initial Company Owner + audit record in one application-database transaction after verified identity and trusted registration state. Identity creation is external, so it is a resumable workflow with compensation/reconciliation, not a falsely claimed distributed SQL transaction. Reject client role, owner_id and tenant_id fields. Invitations and existing-account onboarding require separate checked flows.

Use least-privilege migration/application/identity roles and separate identity database ownership. Tenant tables need tenant_id, correct foreign keys and ownership constraints; future composite foreign keys must prevent a resource referencing another tenant's parent. Apply RLS to tenant-owned data in addition to backend checks, with forced policies where appropriate. Pool reuse must not leak tenant context between requests. Transactions set trusted context locally; absence denies access.

Future domain schemas cover branches/departments, PBX instances/extensions/endpoints, trunks/numbers/routes/IVR, queues/agents, CDR/recording metadata, subscriptions/invoices/payments and integrations. SIP/integration secrets require envelope encryption and separate key management; recording bytes belong in private object storage. Retention/deletion and provider region must be approved before personal data is stored. Two-tenant integration tests must verify SELECT/INSERT/UPDATE/DELETE/export and role escalation against the real database.
