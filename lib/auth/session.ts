import "server-only";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { readRecord, putRecord, removeRecord } from "./store";
import { sessionCookie, authConfig } from "./config";
import { identityProvider, oidc } from "./oidc";
export type Session = {
  accessToken: string;
  refreshToken?: string;
  idToken: string;
  subject: string;
  email: string;
  name: string;
  csrf: string;
  locale: "en" | "ar";
  expiresAt: number;
  tokenExpiresAt: number;
  tenantId?: string;
};
export const opaque = () => randomBytes(32).toString("base64url");
export async function loadSession(): Promise<{
  id: string;
  data: Session;
} | null> {
  const id = (await cookies()).get(sessionCookie)?.value;
  if (!id || !/^[A-Za-z0-9_-]{43}$/.test(id)) return null;
  const data = await readRecord<Session>("session:" + id);
  if (!data || data.expiresAt <= Date.now()) {
    if (data) await removeRecord("session:" + id);
    return null;
  }
  const config = await identityProvider();
  try {
    // Introspection makes provider-side logout/reset/revocation effective at the BFF.
    if (data.tokenExpiresAt < Date.now() + 30000 && data.refreshToken) {
      const tokens = await oidc.refreshTokenGrant(config, data.refreshToken);
      data.accessToken = tokens.access_token;
      data.refreshToken = tokens.refresh_token ?? data.refreshToken;
      data.tokenExpiresAt = Date.now() + Number(tokens.expires_in ?? 60) * 1000;
      data.idToken = tokens.id_token ?? data.idToken;
      await saveSession(id, data);
    }
    const status = await oidc.tokenIntrospection(config, data.accessToken);
    if (!status.active || status.sub !== data.subject) {
      await removeRecord("session:" + id);
      return null;
    }
    return { id, data };
  } catch {
    await removeRecord("session:" + id);
    return null;
  }
}
export async function saveSession(id: string, data: Session) {
  await putRecord(
    "session:" + id,
    data,
    Math.max(1, Math.floor((data.expiresAt - Date.now()) / 1000)),
  );
}
export async function platformFetch(
  session: Session,
  path: string,
  options: RequestInit = {},
) {
  if (!/^\/v1\/[a-z0-9/?=&_-]+$/i.test(path))
    throw new Error("Invalid API path");
  return fetch(authConfig().api + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.accessToken}`,
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(6000),
  });
}
