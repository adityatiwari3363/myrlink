// Avoid Windows batch/console quoting; use the same Quarkus entry point as kc.bat.
import { spawn } from "node:child_process";
import { resolve, join } from "node:path";
const home = resolve(".local/runtime/keycloak-26.8.3");
const java = join(
  process.env.JAVA_HOME || "C:/Program Files/Android/Android Studio/jbr",
  "bin/java.exe",
);
const flags = [
  "-Xms128m",
  "-Xmx768m",
  "--add-opens=java.base/java.util=ALL-UNNAMED",
  "--add-opens=java.base/java.util.concurrent=ALL-UNNAMED",
  "--add-opens=java.base/java.security=ALL-UNNAMED",
  "--add-opens=java.base/java.lang=ALL-UNNAMED",
  "--enable-native-access=ALL-UNNAMED",
  "-Duser.language=en",
  "-Duser.country=US",
  `-Dkc.home.dir=${home}`,
  `-Djboss.server.config.dir=${join(home, "conf")}`,
  `-Dkeycloak.theme.dir=${join(home, "themes")}`,
  "-Djava.util.concurrent.ForkJoinPool.common.threadFactory=io.quarkus.bootstrap.forkjoin.QuarkusForkJoinWorkerThreadFactory",
];
function run(built = false) {
  return new Promise((done, reject) => {
    const child = spawn(
      java,
      [
        ...flags,
        ...(built ? ["-Dkc.config.built=true"] : []),
        "-cp",
        join(home, "lib/quarkus-run.jar"),
        "io.quarkus.bootstrap.runner.QuarkusEntryPoint",
        "start-dev",
        "--http-host=127.0.0.1",
        "--http-port=8080",
        "--import-realm",
      ],
      { stdio: "inherit", windowsHide: true },
    );
    child.on("error", reject);
    child.on("exit", done);
  });
}
let status = await run();
if (status === 10) status = await run(true);
process.exitCode = Number(status ?? 1);
