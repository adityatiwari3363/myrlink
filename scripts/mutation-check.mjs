// Verify that critical regression tests actually detect missing protections.
// The only mutated path is the fixed local route below and is restored in finally.
/* eslint-disable security/detect-non-literal-fs-filename */
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const path = new URL("../app/api/contact/route.ts", import.meta.url);
const source = readFileSync(path, "utf8");
const cases = [
  [
    "origin",
    "    verifyOrigin(request);",
    "    // origin protection removed for local mutation verification",
  ],
  ["rate limit", "if (!ipLimit.allowed)", "if (false)"],
];
let passed = true;
try {
  for (const [name, needle, replacement] of cases) {
    if (!source.includes(needle))
      throw new Error(`Mutation target missing: ${name}`);
    writeFileSync(path, source.replace(needle, replacement));
    const result = spawnSync(
      process.execPath,
      ["node_modules/vitest/vitest.mjs", "run", "tests/contact.test.ts"],
      { encoding: "utf8" },
    );
    const detected =
      result.status !== 0 &&
      /AssertionError|expected.*to be/i.test(result.stdout + result.stderr);
    console.log(
      `${name}: ${detected ? "missing protection detected by tests" : "mutation not detected"}`,
    );
    if (!detected) {
      passed = false;
      console.error(result.stdout + result.stderr);
    }
    writeFileSync(path, source);
  }
} finally {
  writeFileSync(path, source);
}
process.exitCode = passed ? 0 : 1;
