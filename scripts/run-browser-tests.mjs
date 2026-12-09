import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { browserTestPort } from "./browser-test-port.mjs";
import { pruneStaleArtifacts } from "./clean-stale-artifacts.mjs";

export async function availableBrowserPort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  return port;
}

/** Each local run owns its build, server, report and failure evidence. */
export async function browserRunEnvironment(environment = process.env, allocatePort = availableBrowserPort) {
  const env = { ...environment };
  if (env.E2E_PORT) browserTestPort(env.E2E_PORT);
  if (env.CI) return env;
  const id = `${process.pid}-${randomUUID().slice(0, 8)}`;
  if (!env.E2E_BASE_URL && !env.E2E_PORT) env.E2E_PORT = String(await allocatePort());
  env.E2E_REPORT_PATH ||= `output/browser-runs/${id}/report.json`;
  env.E2E_OUTPUT_DIR ||= `output/browser-runs/${id}/tests`;
  return env;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const require = createRequire(import.meta.url);
  const cli = path.join(path.dirname(require.resolve("@playwright/test/package.json")), "cli.js");
  const env = await browserRunEnvironment();
  console.log(
    `Browser run: ${env.E2E_BASE_URL ?? `http://127.0.0.1:${browserTestPort(env.E2E_PORT)}`} (${env.E2E_REPORT_PATH ?? "CI report"})`,
  );
  const child = spawn(process.execPath, [cli, ...process.argv.slice(2)], { stdio: "inherit", env });
  const interrupt = () => child.kill("SIGINT");
  const terminate = () => child.kill("SIGTERM");
  process.on("SIGINT", interrupt);
  process.on("SIGTERM", terminate);
  child.once("error", async (error) => {
    process.off("SIGINT", interrupt);
    process.off("SIGTERM", terminate);
    if (!env.CI && !env.E2E_BASE_URL && !env.E2E_PREBUILT_DIR && env.E2E_PORT) {
      await pruneStaleArtifacts({ include: [path.join("output", `browser-build-${browserTestPort(env.E2E_PORT)}`)] });
    }
    console.error(error.message);
    process.exitCode = 1;
  });
  child.once("exit", async (code) => {
    process.off("SIGINT", interrupt);
    process.off("SIGTERM", terminate);
    if (!env.CI && !env.E2E_BASE_URL && !env.E2E_PREBUILT_DIR && env.E2E_PORT) {
      await pruneStaleArtifacts({ include: [path.join("output", `browser-build-${browserTestPort(env.E2E_PORT)}`)] });
    }
    process.exitCode = code ?? 1;
  });
}
