/* Paths are derived only from entries under this workspace, never request input. */
/* eslint-disable security/detect-non-literal-fs-filename */
import { readdir, readFile, stat } from "node:fs/promises";
import { resolve, relative, extname } from "node:path";
const root = resolve(".");
const skip = new Set([
  "node_modules",
  ".git",
  "test-results",
  "playwright-report",
  ".local",
  ".phase1-review",
]);
const patterns = [
  /\b(?:sk_live_|rk_live_)[A-Za-z0-9]{16,}/,
  /\bAKIA[A-Z0-9]{16}\b/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}/,
  /\bsk-(?:proj-)?[A-Za-z0-9_-]{40,}/,
];
const extensions = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".json",
  ".html",
  ".txt",
  ".yaml",
  ".yml",
  ".env",
  ".example",
  ".md",
]);
let scanned = 0;
let findings = 0;
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (
      skip.has(entry.name) ||
      entry.name.startsWith(".next-cache-") ||
      (entry.name.startsWith(".env") && entry.name !== ".env.example") ||
      entry.name === "scan-secrets.mjs"
    )
      continue;
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(path);
      continue;
    }
    if (!extensions.has(extname(path)) || (await stat(path)).size > 30_000_000)
      continue;
    scanned++;
    const contents = await readFile(path, "utf8");
    if (patterns.some((pattern) => pattern.test(contents))) {
      findings++;
      console.error(
        `Potential credential in ${relative(root, path)} (value redacted)`,
      );
    }
  }
}
await walk(root);
console.log(
  `Credential-pattern scan: ${scanned} files, ${findings} findings. Does not replace history scanning or provider review.`,
);
process.exitCode = findings ? 1 : 0;
