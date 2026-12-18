// Compare only public artifacts with actual ignored local secrets; never print values.
/* eslint-disable security/detect-non-literal-fs-filename */
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
const settings = JSON.parse(
  await readFile(".local/phase1-settings.json", "utf8"),
);
const env = JSON.parse(await readFile(".local/phase1-env.json", "utf8"));
const dist = JSON.parse(await readFile(".local/phase1-build-dir.json", "utf8"));
if (!/^\.next-phase1-build-\d{13,16}$/.test(dist))
  throw Error("Invalid local build path");
const privateValues = [
  ...Object.values(settings),
  env.AUTH_DATABASE_URL,
  env.PLATFORM_DATABASE_URL,
].filter((v) => typeof v === "string" && v.length > 20);
let scanned = 0,
  findings = 0;
async function walk(path) {
  for (const item of await readdir(path, { withFileTypes: true })) {
    const child = join(path, item.name);
    if (item.isDirectory()) await walk(child);
    else {
      const bytes = await readFile(child);
      scanned++;
      if (privateValues.some((value) => bytes.includes(Buffer.from(value)))) {
        findings++;
        console.log("Private-value match in public artifact (value redacted)");
      }
    }
  }
}
await walk("public");
await walk(join(dist, "static"));
for (const path of ["/", "/login", "/register", "/ar/login"]) {
  const body = await (await fetch("http://localhost:3100" + path)).text();
  scanned++;
  if (privateValues.some((value) => body.includes(value))) findings++;
}
console.log(
  JSON.stringify({
    check:
      "Known local secret values absent from public files, active static build and sampled HTML",
    scanned,
    findings,
  }),
);
process.exitCode = findings ? 1 : 0;
