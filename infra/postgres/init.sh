#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username postgres <<'SQL'
CREATE DATABASE gulf_platform;
CREATE ROLE identity_runtime LOGIN;
CREATE DATABASE gulf_identity OWNER identity_runtime;
REVOKE CONNECT ON DATABASE gulf_identity FROM PUBLIC;
GRANT CONNECT ON DATABASE gulf_identity TO identity_runtime;
SQL
psql -v ON_ERROR_STOP=1 --username postgres --dbname gulf_platform --file /migrations/001_foundation.sql
psql -v ON_ERROR_STOP=1 --username postgres --dbname gulf_platform -v runtime_password="$PLATFORM_PASSWORD" -v web_password="$WEB_PASSWORD" -v identity_password="$IDENTITY_PASSWORD" <<'SQL'
ALTER ROLE platform_runtime LOGIN PASSWORD :'runtime_password';
ALTER ROLE web_sessions LOGIN PASSWORD :'web_password';
ALTER ROLE identity_runtime PASSWORD :'identity_password';
REVOKE CONNECT ON DATABASE gulf_platform FROM PUBLIC;
GRANT CONNECT ON DATABASE gulf_platform TO platform_runtime,web_sessions;
CREATE TABLE schema_migrations(version text PRIMARY KEY);
INSERT INTO schema_migrations VALUES('001');
SQL
