// Authorized local visual update only; do not recreate realms, users or authentication flows.
import { readFile, writeFile, copyFile } from "node:fs/promises";
const root = "infra/keycloak/gulf-support/login/resources/";
await copyFile("public/brand/myrlink-wordmark.svg", root + "img/myrlink.svg");
await copyFile(
  "public/brand/myrlink-wordmark-dark.svg",
  root + "img/myrlink-dark.svg",
);
await copyFile(
  "public/fonts/oxygen-light.ttf",
  root + "fonts/oxygen-light.ttf",
);
await copyFile(
  "public/fonts/ibm-plex-sans-arabic-regular.ttf",
  root + "fonts/arabic.ttf",
);
await copyFile("public/fonts/Oxygen-OFL.txt", root + "fonts/Oxygen-OFL.txt");
await copyFile(
  "public/fonts/IBM-Plex-Sans-Arabic-OFL.txt",
  root + "fonts/IBM-Plex-Sans-Arabic-OFL.txt",
);
const template = JSON.parse(
  await readFile("infra/keycloak/realm-template.json", "utf8"),
);
template.displayName = "MYRLINK";
template.displayNameHtml = "MYRLINK";
template.smtpServer.fromDisplayName = "MYRLINK";
template.clients[0].name = "MYRLINK Web";
await writeFile(
  "infra/keycloak/realm-template.json",
  JSON.stringify(template, null, 2) + "\n",
);
const settings = JSON.parse(
  await readFile(".local/phase1-settings.json", "utf8"),
);
const r = await fetch(
  "http://localhost:8080/realms/master/protocol/openid-connect/token",
  {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "password",
      client_id: "admin-cli",
      username: "local-operator",
      password: settings.keycloakAdmin,
    }),
  },
);
if (!r.ok) throw Error("Local identity operator authentication failed");
const token = await r.json(),
  headers = {
    authorization: "Bearer " + token.access_token,
    "Content-Type": "application/json",
  };
const url = "http://localhost:8080/admin/realms/gulf-support";
const current = await fetch(url, { headers });
if (!current.ok) throw Error("Cannot read local realm");
const realm = await current.json();
const update = await fetch(url, {
  method: "PUT",
  headers,
  body: JSON.stringify({
    displayName: "MYRLINK",
    displayNameHtml: "MYRLINK",
    smtpServer: { ...realm.smtpServer, fromDisplayName: "MYRLINK" },
  }),
});
if (!update.ok) throw Error("Local identity branding update failed");
console.log(
  "Updated local MYRLINK display identity; existing realm, users, credentials and policies preserved.",
);
