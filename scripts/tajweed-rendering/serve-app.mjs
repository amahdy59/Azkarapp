import { spawn } from "node:child_process";
import path from "node:path";
const vite = path.resolve("node_modules/vite/bin/vite.js");
async function run(args) {
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [vite, ...args], { stdio: "inherit", env: process.env });
    const stop = () => child.kill("SIGINT");
    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
    child.once("error", reject);
    child.once("exit", (code) => {
      process.off("SIGINT", stop);
      process.off("SIGTERM", stop);
      if (code === 0) resolve();
      else reject(Error(`Review server exited ${code}`));
    });
  });
}
const directory = "output/tajweed-phase4/frozen-app";
try {
  await run(["build", "--mode", "qf-source-review", "--outDir", directory]);
  await run([
    "preview",
    "--mode",
    "qf-source-review",
    "--outDir",
    directory,
    "--host",
    "127.0.0.1",
    "--port",
    "4318",
    "--strictPort",
  ]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
