import { Pool, type PoolClient } from "pg";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { HttpException } from "@nestjs/common";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";

const issuer = process.env.OIDC_ISSUER!;
const keys = createRemoteJWKSet(
  new URL(`${issuer}/protocol/openid-connect/certs`),
  { timeoutDuration: 5000 },
);
export const companySchema = z.strictObject({
  companyName: z.string().trim().min(2).max(160),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .refine((code) => {
      const label = new Intl.DisplayNames(["en"], { type: "region" }).of(code);
      return Boolean(label) && label !== code && code !== "ZZ";
    }),
  phone: z.string().regex(/^\+[1-9][0-9]{7,14}$/),
  timeZone: z
    .string()
    .max(80)
    .refine((v) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: v });
        return true;
      } catch {
        return false;
      }
    }),
  consent: z.literal(true),
});
export const updateSchema = z.strictObject({
  companyName: z.string().trim().min(2).max(160),
});
const uuid = z.string().uuid();
type Identity = {
  issuer: string;
  subject: string;
  email: string;
  name: string;
};
export class Platform {
  readonly pool = new Pool({
    connectionString: process.env.PLATFORM_DATABASE_URL,
    max: 8,
    connectionTimeoutMillis: 4000,
    statement_timeout: 5000,
    idleTimeoutMillis: 10000,
  });
  async identity(authorization?: string): Promise<Identity> {
    let stage = "signature";
    if (!authorization?.startsWith("Bearer ") || authorization.length > 16000)
      throw new HttpException("Authentication required", 401);
    try {
      const { payload } = await jwtVerify(authorization.slice(7), keys, {
        issuer,
        audience: "gulf-platform",
        algorithms: ["RS256"],
        clockTolerance: 5,
      });
      stage = "verified_claims";
      if (!payload.sub) throw new Error("Unverified");
      const introspection = await fetch(
        `${issuer}/protocol/openid-connect/token/introspect`,
        {
          method: "POST",
          body: new URLSearchParams({
            client_id: process.env.OIDC_CLIENT_ID || "gulf-web",
            client_secret: process.env.OIDC_CLIENT_SECRET!,
            token: authorization.slice(7),
          }),
          signal: AbortSignal.timeout(4000),
        },
      );
      stage = "introspection";
      if (!introspection.ok) {
        stage = "introspection_http_" + introspection.status;
        throw new Error("Identity unavailable");
      }
      const verified = (await introspection.json()) as {
        active?: boolean;
        sub?: string;
        email_verified?: boolean;
        email?: string;
        name?: string;
      };
      if (verified.active !== true) {
        stage = "inactive";
        throw new Error("Inactive");
      }
      if (verified.sub !== payload.sub) {
        stage = "subject_mismatch";
        throw new Error("Subject mismatch");
      }
      if (verified.email_verified !== true) {
        stage = "unverified_email";
        throw new Error("Unverified email");
      }
      if (typeof verified.email !== "string") {
        stage = "email_missing";
        throw new Error("Missing email");
      }
      return {
        issuer,
        subject: payload.sub,
        email: verified.email,
        name:
          typeof verified.name === "string" ? verified.name : verified.email,
      };
    } catch (error) {
      const code =
        error &&
        typeof error === "object" &&
        "code" in error &&
        typeof error.code === "string" &&
        /^[A-Z0-9_]{1,70}$/.test(error.code)
          ? error.code
          : "IDENTITY_REJECTED";
      console.warn(
        JSON.stringify({ event: "platform_identity_rejected", stage, code }),
      );
      throw new HttpException("Authentication required", 401);
    }
  }
  async context<T>(
    authorization: string | undefined,
    action: (db: PoolClient, actor: string) => Promise<T>,
  ) {
    const identity = await this.identity(authorization);
    const db = await this.pool.connect();
    try {
      await db.query("BEGIN");
      const key = createHash("sha256")
        .update(identity.issuer + identity.subject)
        .digest("hex");
      const limit = await db.query(
        `INSERT INTO api_limits(key,count,expires_at) VALUES($1,1,now()+interval '1 minute') ON CONFLICT(key) DO UPDATE SET count=CASE WHEN api_limits.expires_at<now() THEN 1 ELSE api_limits.count+1 END, expires_at=CASE WHEN api_limits.expires_at<now() THEN now()+interval '1 minute' ELSE api_limits.expires_at END RETURNING count`,
        [key],
      );
      // Commit the distributed counter independently so rejected requests cannot roll it back.
      await db.query("COMMIT");
      if (limit.rows[0].count > 120)
        throw new HttpException("Please try again later", 429);
      await db.query("BEGIN");
      const result = await db.query("SELECT sync_identity($1,$2,$3,$4) AS id", [
        identity.issuer,
        identity.subject,
        identity.email,
        identity.name,
      ]);
      const actor = result.rows[0].id as string;
      await db.query(
        "SELECT set_config('app.actor_id',$1,true),set_config('app.tenant_id','',true)",
        [actor],
      );
      const value = await action(db, actor);
      await db.query("COMMIT");
      return value;
    } catch (error) {
      await db.query("ROLLBACK");
      throw error;
    } finally {
      db.release();
    }
  }
  async membership(db: PoolClient, tenant: string, permission: string) {
    if (!uuid.safeParse(tenant).success)
      throw new HttpException("Not found", 404);
    const result = await db.query(
      `SELECT m.role_name FROM tenant_memberships m JOIN role_permissions p ON p.role_name=m.role_name WHERE m.tenant_id=$1 AND p.permission_name=$2`,
      [tenant, permission],
    );
    if (!result.rowCount) throw new HttpException("Not found", 404);
    await db.query("SELECT set_config('app.tenant_id',$1,true)", [tenant]);
    return result.rows[0].role_name as string;
  }
  me(auth?: string) {
    return this.context(auth, async (db, actor) => {
      const profile = await db.query(
        "SELECT id,email,full_name FROM app_users WHERE id=$1",
        [actor],
      );
      const memberships = await db.query(
        "SELECT t.id,t.company_name,m.role_name,t.country,t.time_zone FROM tenants t JOIN tenant_memberships m ON m.tenant_id=t.id ORDER BY t.created_at",
      );
      return { user: profile.rows[0], memberships: memberships.rows };
    });
  }
  onboard(auth: string | undefined, body: unknown) {
    return this.context(auth, async (db, actor) => {
      const parsed = companySchema.safeParse(body);
      if (!parsed.success)
        throw new HttpException("Check your company details", 400);
      const b = parsed.data;
      const correlation = randomUUID();
      const result = await db.query(
        "SELECT onboard_company($1,$2,$3,$4,$5,$6,$7) AS id",
        [
          actor,
          b.companyName,
          b.country,
          b.phone,
          b.timeZone,
          "2026-12-16",
          correlation,
        ],
      );
      return { tenantId: result.rows[0].id };
    });
  }
  company(auth: string | undefined, tenant: string) {
    return this.context(auth, async (db) => {
      const role = await this.membership(db, tenant, "company:read");
      const result = await db.query(
        "SELECT id,company_name,country,phone,time_zone,created_at FROM tenants WHERE id=$1",
        [tenant],
      );
      if (!result.rowCount) throw new HttpException("Not found", 404);
      return {
        ...result.rows[0],
        role,
        telephony: {
          status: "disconnected",
          activeCalls: null,
          extensions: null,
        },
      };
    });
  }
  update(auth: string | undefined, tenant: string, body: unknown) {
    return this.context(auth, async (db, actor) => {
      await this.membership(db, tenant, "company:update");
      const data = updateSchema.safeParse(body);
      if (!data.success) throw new HttpException("Invalid details", 400);
      const result = await db.query(
        "UPDATE tenants SET company_name=$1 WHERE id=$2 RETURNING id,company_name",
        [data.data.companyName, tenant],
      );
      if (!result.rowCount) throw new HttpException("Not found", 404);
      await db.query(
        "INSERT INTO audit_logs(tenant_id,actor_id,action,correlation_id) VALUES($1,$2,$3,$4)",
        [tenant, actor, "company.updated", randomUUID()],
      );
      return result.rows[0];
    });
  }
  audit(auth: string | undefined, tenant: string, rawLimit?: string) {
    return this.context(auth, async (db) => {
      await this.membership(db, tenant, "audit:read");
      const limit = z.coerce
        .number()
        .int()
        .min(1)
        .max(100)
        .safeParse(rawLimit ?? "25");
      if (!limit.success) throw new HttpException("Invalid limit", 400);
      return (
        await db.query(
          "SELECT id,action,correlation_id,created_at FROM audit_logs WHERE tenant_id=$1 ORDER BY created_at DESC,id LIMIT $2",
          [tenant, limit.data],
        )
      ).rows;
    });
  }
}
