// Reviewable comparison to the original local snapshot. No Git repository is assumed.
// Public file hashes are not credentials; input paths come only from the local baseline.
/* eslint-disable security/detect-non-literal-fs-filename, security/detect-possible-timing-attacks */
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const baseline = JSON.parse(
  await readFile(".phase1-review/baseline.json", "utf8"),
);
const changes = [];
let patch = "";
for (const [path, hash] of Object.entries(baseline)) {
  const current = await readFile(path);
  if (createHash("sha256").update(current).digest("hex") === hash) continue;
  changes.push(path);
  try {
    patch += execFileSync(
      "git",
      [
        "diff",
        "--no-index",
        "--no-ext-diff",
        "--",
        join(".phase1-review/before", path + ".txt"),
        path,
      ],
      { encoding: "utf8", windowsHide: true },
    );
  } catch (error) {
    if (error.status !== 1) throw error;
    patch += error.stdout;
  }
}
await writeFile(".phase1-review/current-diff.patch", patch);
await writeFile(
  "docs/phase1/baseline-comparison.json",
  JSON.stringify(
    {
      comparedAt: new Date().toISOString(),
      baselineFiles: Object.keys(baseline).length,
      changedFiles: changes,
      noGitRepository: true,
      limitations:
        "Only existing files captured by the original snapshot are compared. Added files and scripts require separate review.",
    },
    null,
    2,
  ),
);
console.log(JSON.stringify(changes));
