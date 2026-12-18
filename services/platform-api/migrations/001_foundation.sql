-- Run as a dedicated migration owner. Runtime roles must never own tenant tables.
BEGIN;
DO $$ BEGIN
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='platform_runtime') THEN CREATE ROLE platform_runtime NOLOGIN NOBYPASSRLS; END IF;
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='web_sessions') THEN CREATE ROLE web_sessions NOLOGIN NOBYPASSRLS; END IF;
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='platform_bootstrap') THEN CREATE ROLE platform_bootstrap NOLOGIN BYPASSRLS; END IF;
END $$;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
CREATE TABLE IF NOT EXISTS app_users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), issuer text NOT NULL, subject text NOT NULL,
 email text NOT NULL, full_name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(issuer,subject)
);
CREATE TABLE IF NOT EXISTS tenants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_name text NOT NULL CHECK(length(company_name) BETWEEN 2 AND 160),
 country char(2) NOT NULL, phone text NOT NULL CHECK(phone ~ '^\+[1-9][0-9]{7,14}$'),
 time_zone text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS roles (name text PRIMARY KEY);
CREATE TABLE IF NOT EXISTS permissions (name text PRIMARY KEY);
CREATE TABLE IF NOT EXISTS role_permissions (
 role_name text REFERENCES roles(name), permission_name text REFERENCES permissions(name), PRIMARY KEY(role_name,permission_name)
);
INSERT INTO roles VALUES ('company_owner'),('company_admin'),('read_only_auditor') ON CONFLICT DO NOTHING;
INSERT INTO permissions VALUES ('dashboard:read'),('company:read'),('company:update'),('audit:read') ON CONFLICT DO NOTHING;
INSERT INTO role_permissions SELECT r.name,p.name FROM roles r CROSS JOIN permissions p
 WHERE r.name IN ('company_owner','company_admin') OR p.name IN ('dashboard:read','company:read','audit:read') ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS tenant_memberships (
 tenant_id uuid NOT NULL REFERENCES tenants(id), user_id uuid NOT NULL REFERENCES app_users(id),
 role_name text NOT NULL REFERENCES roles(name), created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(tenant_id,user_id)
);
CREATE INDEX IF NOT EXISTS memberships_user ON tenant_memberships(user_id);
CREATE TABLE IF NOT EXISTS onboarding_requests (
 user_id uuid PRIMARY KEY REFERENCES app_users(id), tenant_id uuid NOT NULL UNIQUE REFERENCES tenants(id),
 policy_version text NOT NULL, accepted_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS audit_logs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
 actor_id uuid NOT NULL REFERENCES app_users(id), action text NOT NULL, correlation_id uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_tenant_time ON audit_logs(tenant_id,created_at DESC,id);
CREATE TABLE IF NOT EXISTS auth_records (key text PRIMARY KEY, value text NOT NULL, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS auth_limits (key text PRIMARY KEY, count integer NOT NULL CHECK(count>0), expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS api_limits (key text PRIMARY KEY, count integer NOT NULL CHECK(count>0), expires_at timestamptz NOT NULL);
GRANT USAGE ON SCHEMA public TO platform_runtime,web_sessions,platform_bootstrap;
GRANT SELECT ON app_users,tenants,tenant_memberships,roles,permissions,role_permissions,audit_logs TO platform_runtime;
GRANT UPDATE(company_name) ON tenants TO platform_runtime;
GRANT INSERT ON audit_logs TO platform_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON api_limits TO platform_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON auth_records,auth_limits TO web_sessions;
GRANT SELECT,INSERT,UPDATE ON app_users,tenants,tenant_memberships,onboarding_requests,audit_logs TO platform_bootstrap;

CREATE OR REPLACE FUNCTION current_actor() RETURNS uuid LANGUAGE sql STABLE
 AS $$ SELECT nullif(current_setting('app.actor_id',true),'')::uuid $$;
CREATE OR REPLACE FUNCTION current_tenant() RETURNS uuid LANGUAGE sql STABLE
 AS $$ SELECT nullif(current_setting('app.tenant_id',true),'')::uuid $$;
ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_users FORCE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants FORCE ROW LEVEL SECURITY;
ALTER TABLE tenant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_memberships FORCE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE onboarding_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_requests FORCE ROW LEVEL SECURITY;
CREATE POLICY own_identity ON app_users FOR SELECT USING(id=current_actor());
CREATE POLICY own_membership ON tenant_memberships FOR SELECT USING(user_id=current_actor());
CREATE POLICY tenant_read ON tenants FOR SELECT USING(EXISTS(SELECT 1 FROM tenant_memberships m WHERE m.tenant_id=tenants.id AND m.user_id=current_actor()));
CREATE POLICY tenant_update ON tenants FOR UPDATE
 USING(id=current_tenant() AND EXISTS(SELECT 1 FROM tenant_memberships m WHERE m.tenant_id=tenants.id AND m.user_id=current_actor() AND m.role_name IN ('company_owner','company_admin')))
 WITH CHECK(id=current_tenant());
CREATE POLICY audit_read ON audit_logs FOR SELECT USING(tenant_id=current_tenant() AND EXISTS(SELECT 1 FROM tenant_memberships m WHERE m.tenant_id=audit_logs.tenant_id AND m.user_id=current_actor()));
CREATE POLICY audit_write ON audit_logs FOR INSERT WITH CHECK(actor_id=current_actor() AND tenant_id=current_tenant() AND EXISTS(SELECT 1 FROM tenant_memberships m WHERE m.tenant_id=audit_logs.tenant_id AND m.user_id=current_actor() AND m.role_name IN ('company_owner','company_admin')));

CREATE OR REPLACE FUNCTION sync_identity(p_issuer text,p_subject text,p_email text,p_name text) RETURNS uuid
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 DECLARE uid uuid; BEGIN
 IF length(p_issuer)>300 OR length(p_subject)>200 OR length(p_email)>254 OR length(p_name)>160 THEN RAISE EXCEPTION 'Invalid identity'; END IF;
 INSERT INTO public.app_users(issuer,subject,email,full_name) VALUES(p_issuer,p_subject,p_email,p_name)
 ON CONFLICT(issuer,subject) DO UPDATE SET email=EXCLUDED.email,full_name=EXCLUDED.full_name RETURNING id INTO uid;
 RETURN uid; END $$;
ALTER FUNCTION sync_identity(text,text,text,text) OWNER TO platform_bootstrap;
REVOKE ALL ON FUNCTION sync_identity(text,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sync_identity(text,text,text,text) TO platform_runtime;

CREATE OR REPLACE FUNCTION onboard_company(p_actor uuid,p_company text,p_country text,p_phone text,p_zone text,p_policy text,p_correlation uuid) RETURNS uuid
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 DECLARE tid uuid; BEGIN
 IF p_actor IS DISTINCT FROM public.current_actor() OR p_policy<>'2026-12-16' OR p_country !~ '^[A-Z]{2}$' OR NOT EXISTS(SELECT 1 FROM pg_timezone_names WHERE name=p_zone) THEN RAISE EXCEPTION 'Invalid onboarding'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_actor::text,0));
 SELECT tenant_id INTO tid FROM public.onboarding_requests WHERE user_id=p_actor;
 IF tid IS NOT NULL THEN RETURN tid; END IF;
 INSERT INTO public.tenants(company_name,country,phone,time_zone) VALUES(p_company,p_country,p_phone,p_zone) RETURNING id INTO tid;
 INSERT INTO public.tenant_memberships(tenant_id,user_id,role_name) VALUES(tid,p_actor,'company_owner');
 INSERT INTO public.onboarding_requests(user_id,tenant_id,policy_version) VALUES(p_actor,tid,p_policy);
 INSERT INTO public.audit_logs(tenant_id,actor_id,action,correlation_id) VALUES(tid,p_actor,'company.created',p_correlation);
 RETURN tid; END $$;
ALTER FUNCTION onboard_company(uuid,text,text,text,text,text,uuid) OWNER TO platform_bootstrap;
REVOKE ALL ON FUNCTION onboard_company(uuid,text,text,text,text,text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION onboard_company(uuid,text,text,text,text,text,uuid) TO platform_runtime;
COMMIT;
