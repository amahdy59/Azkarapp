import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { browserTestPort } from "./browser-test-port.mjs";
import { browserTestEnvironment } from "./browser-test-environment.mjs";
import { verifyBrowserBuild } from "./browser-build.mjs";
import { protectArtifact, pruneStaleArtifacts } from "./clean-stale-artifacts.mjs";

const require = createRequire(import.meta.url);
const vite = path.join(path.dirname(require.resolve("vite/package.json")), "bin/vite.js");

async function run(args) {
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [vite, ...args], {
      stdio: "inherit",
      env: browserTestEnvironment(browserTestPort()),
    });
    const interrupt = () => child.kill("SIGINT");
    const terminate = () => child.kill("SIGTERM");
    process.on("SIGINT", interrupt);
    process.on("SIGTERM", terminate);
    const cleanup = () => {
      process.off("SIGINT", interrupt);
      process.off("SIGTERM", terminate);
    };
    child.once("error", (error) => {
      cleanup();
      reject(error);
    });
    child.once("exit", (code, signal) => {
      cleanup();
      if (code === 0) resolve();
      else reject(new Error(`Vite exited with ${signal ?? code}.`));
    });
  });
}

const port = browserTestPort();
// Independent browser runs already reserve distinct ports; their immutable
// build snapshots must be distinct too, or one build deletes another's chunks.
const prebuilt = Boolean(process.env.E2E_PREBUILT_DIR);
const output = process.env.E2E_PREBUILT_DIR ?? path.join("output", `browser-build-${port}`);
try {
  if (prebuilt) {
    if (!process.env.CI) throw new Error("Shared browser artifacts are CI-only; local runs must build their snapshot.");
    await verifyBrowserBuild(output, port);
  } else {
    if (!process.env.CI) await protectArtifact(output);
    await run(["build", "--outDir", output]);
  }
  await run(["preview", "--outDir", output, "--host", "127.0.0.1", "--port", String(port), "--strictPort"]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (!process.env.CI) {
    await pruneStaleArtifacts({ include: prebuilt ? [] : [output] });
  }
}
