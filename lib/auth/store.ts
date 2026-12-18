import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import { Pool } from "pg";
import { createClient } from "redis";

// PostgreSQL is an explicit local runtime mode, never a silent Redis outage fallback.
const pool = new Pool({
  connectionString: process.env.AUTH_DATABASE_URL,
  max: 4,
  connectionTimeoutMillis: 3000,
  statement_timeout: 4000,
});
const redisClient = createClient({
  url: process.env.REDIS_URL,
  socket: { connectTimeout: 3000, reconnectStrategy: false },
});
let redisPromise: Promise<typeof redisClient> | undefined;
async function redis() {
  if (!redisPromise)
    redisPromise = (async () => {
      redisClient.on("error", () => {});
      await redisClient.connect();
      return redisClient;
    })();
  return redisPromise;
}
function backend() {
  const b = process.env.AUTH_STORE;
  if (b === "redis" && process.env.REDIS_URL) return b;
  if (
    b === "postgres" &&
    process.env.AUTH_DATABASE_URL &&
    process.env.SITE_ENV !== "production"
  )
    return b;
  throw new Error("Session storage is not configured");
}
const key = (s: string) => createHash("sha256").update(s).digest("hex");
function seal(value: unknown) {
  const iv = randomBytes(12);
  const c = createCipheriv(
    "aes-256-gcm",
    Buffer.from(process.env.AUTH_SESSION_KEY!, "hex"),
    iv,
  );
  const encrypted = Buffer.concat([
    c.update(JSON.stringify(value), "utf8"),
    c.final(),
  ]);
  return Buffer.concat([iv, c.getAuthTag(), encrypted]).toString("base64url");
}
function open<T>(value: string): T {
  const b = Buffer.from(value, "base64url");
  const c = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(process.env.AUTH_SESSION_KEY!, "hex"),
    b.subarray(0, 12),
  );
  c.setAuthTag(b.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([c.update(b.subarray(28)), c.final()]).toString("utf8"),
  ) as T;
}
export async function putRecord(name: string, value: unknown, ttl: number) {
  const encrypted = seal(value);
  if (backend() === "redis")
    await (await redis()).set(key(name), encrypted, { EX: ttl });
  else
    await pool.query(
      `INSERT INTO auth_records(key,value,expires_at) VALUES($1,$2,now()+$3*interval '1 second') ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,expires_at=EXCLUDED.expires_at`,
      [key(name), encrypted, ttl],
    );
}
export async function readRecord<T>(name: string): Promise<T | null> {
  const value =
    backend() === "redis"
      ? await (await redis()).get(key(name))
      : (
          await pool.query(
            "SELECT value FROM auth_records WHERE key=$1 AND expires_at>now()",
            [key(name)],
          )
        ).rows[0]?.value;
  return value ? open<T>(value) : null;
}
export async function takeRecord<T>(name: string): Promise<T | null> {
  const value =
    backend() === "redis"
      ? await (await redis()).getDel(key(name))
      : (
          await pool.query(
            "DELETE FROM auth_records WHERE key=$1 AND expires_at>now() RETURNING value",
            [key(name)],
          )
        ).rows[0]?.value;
  return value ? open<T>(value) : null;
}
export async function removeRecord(name: string) {
  if (backend() === "redis") await (await redis()).del(key(name));
  else await pool.query("DELETE FROM auth_records WHERE key=$1", [key(name)]);
}
export async function authLimit(name: string, limit = 15, seconds = 600) {
  let count: number;
  if (backend() === "redis")
    count = Number(
      await (
        await redis()
      ).eval(
        "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n",
        { keys: [key("limit:" + name)], arguments: [String(seconds)] },
      ),
    );
  else
    count = (
      await pool.query(
        `INSERT INTO auth_limits(key,count,expires_at) VALUES($1,1,now()+$2*interval '1 second') ON CONFLICT(key) DO UPDATE SET count=CASE WHEN auth_limits.expires_at<now() THEN 1 ELSE auth_limits.count+1 END,expires_at=CASE WHEN auth_limits.expires_at<now() THEN now()+$2*interval '1 second' ELSE auth_limits.expires_at END RETURNING count`,
        [key(name), seconds],
      )
    ).rows[0].count;
  return count <= limit;
}
export async function storeReady() {
  if (backend() === "redis") await (await redis()).ping();
  else await pool.query("SELECT 1");
}
