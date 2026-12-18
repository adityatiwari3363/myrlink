import "server-only";
import * as oidc from "openid-client";
import { authConfig } from "./config";
let pending: Promise<oidc.Configuration> | undefined;
export async function identityProvider() {
  if (!pending)
    pending = (async () => {
      const c = authConfig();
      const config = await oidc.discovery(
        new URL(c.issuer),
        c.clientId,
        c.clientSecret,
        oidc.ClientSecretPost(c.clientSecret),
        {
          timeout: 5,
          execute:
            new URL(c.issuer).protocol === "https:"
              ? []
              : [oidc.allowInsecureRequests],
        },
      );
      const metadata = config.serverMetadata();
      for (const endpoint of [
        metadata.authorization_endpoint,
        metadata.token_endpoint,
        metadata.jwks_uri,
        metadata.introspection_endpoint,
        metadata.end_session_endpoint,
      ])
        if (endpoint && new URL(endpoint).origin !== new URL(c.issuer).origin)
          throw new Error("Unexpected identity endpoint");
      return config;
    })().catch((e) => {
      pending = undefined;
      throw e;
    });
  return pending;
}
export { oidc };
