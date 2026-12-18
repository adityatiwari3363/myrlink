import { readFile, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
const env = JSON.parse(await readFile(".local/phase1-env.json", "utf8"));
const publicPreview = process.argv.includes("--public");
if (publicPreview) env.AUTH_ORIGIN = "http://localhost:3000";
const command = process.argv[2] || "start";
if (!["build", "start", "dev"].includes(command))
  throw Error("Use build, start or dev");
let dist = ".next-phase1";
if (command === "build") dist = ".next-phase1-build-" + Date.now();
else
  try {
    dist = JSON.parse(await readFile(".local/phase1-build-dir.json", "utf8"));
  } catch {
    /* First local development start. */
  }
if (
  typeof dist !== "string" ||
  !(
    dist === ".next-phase1" ||
    (dist.startsWith(".next-phase1-build-") &&
      /^\d{13,16}$/.test(dist.slice(".next-phase1-build-".length)))
  )
)
  throw Error("Invalid local build directory");
const child = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    command,
    ...(command === "build"
      ? []
      : ["--port", publicPreview ? "3000" : "3100", "--hostname", "127.0.0.1"]),
  ],
  {
    env: { ...process.env, ...env, NEXT_DIST_DIR: dist },
    stdio: "inherit",
    windowsHide: true,
  },
);
child.on("exit", async (code) => {
  if (command === "build" && code === 0)
    await writeFile(".local/phase1-build-dir.json", JSON.stringify(dist));
  process.exitCode = code ?? 1;
});
