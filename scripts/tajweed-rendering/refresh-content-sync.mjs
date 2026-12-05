// Local, server-only verification. This command has no publishing/upload path.
import { readFile, writeFile, rename, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { authenticatedReader } from "./verify-content-sync.mjs";
import { syncContent } from "./sync-engine.mjs";
import { FULL_OUT } from "./confirm-edition.mjs";

export async function refreshLocal(env) {
  const directory = path.join(FULL_OUT, "private-sync");
  await mkdir(directory, { recursive: true });
  const target = path.join(directory, "state.json");
  let previous;
  try {
    previous = JSON.parse(await readFile(target, "utf8"));
  } catch (error) {
    // eslint-disable-next-line preserve-caught-error -- local file paths stay private
    if (error.code !== "ENOENT") throw Error("QF_LOCAL_STATE_INVALID");
  }
  const read = await authenticatedReader(env);
  let result;
  try {
    result = await syncContent(read, previous);
  } catch (error) {
    // A rejected checkpoint is recoverable through a complete bootstrap.
    if (!previous || !["QF_HTTP_409", "QF_HTTP_410"].includes(error.message)) throw error;
    result = await syncContent(read, null);
    result.summary.rebootstrapped = true;
  }
  // Atomic replacement: the checkpoint never advances without all its rows.
  const pending = path.join(directory, "state.pending.json");
  try {
    await writeFile(pending, JSON.stringify(result.state), { mode: 0o600 });
    await rename(pending, target);
  } finally {
    await rm(pending, { force: true });
  }
  const summary = {
    ...result.summary,
    mode: previous ? "incremental" : "bootstrap",
    resourceRows: Object.fromEntries(Object.entries(result.state.resources).map(([key, r]) => [key, r.rows.length])),
    publication: "local only; no upload, deployment, public data or token output",
  };
  await writeFile(path.join(FULL_OUT, "ongoing-sync-verification.json"), JSON.stringify(summary, null, 2) + "\n");
  return summary;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(await refreshLocal(process.env), null, 2));
  } catch (error) {
    console.error(/^QF_[A-Z_0-9]+$/.test(error.message) ? error.message : "QF_LOCAL_REFRESH_FAILED");
    process.exitCode = 2;
  }
}
