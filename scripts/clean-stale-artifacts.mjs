import { readdir, rm, stat } from "node:fs/promises";
import path from "node:path";

export const DEFAULT_STALE_AGE_MS = 2 * 60 * 60 * 1000;

const STALE_TARGETS = [
  { dir: "output", prefixes: ["check-build-", "browser-build-"] },
  { dir: "coverage", prefixes: ["check-"] },
];

async function safeRemove(targetPath) {
  try {
    await rm(targetPath, { recursive: true, force: true, maxRetries: 2, retryDelay: 50 });
    return true;
  } catch {
    // Active workers on Windows may hold transient handles on unrelated sibling runs.
    return false;
  }
}

/**
 * Removes owned ephemeral build/coverage directories plus stale orphaned ones
 * older than `maxAgeMs`. Reports, evidence, traces, and CI artifacts are untouched.
 */
export async function pruneStaleArtifacts({
  cwd = process.cwd(),
  maxAgeMs = DEFAULT_STALE_AGE_MS,
  now = Date.now(),
  include = [],
} = {}) {
  const removed = [];
  const seen = new Set();
  for (const relative of include) {
    if (!relative) continue;
    const full = path.resolve(cwd, relative);
    if (seen.has(full)) continue;
    seen.add(full);
    if (await safeRemove(full)) removed.push(relative);
  }
  const cutoff = now - maxAgeMs;
  for (const { dir, prefixes } of STALE_TARGETS) {
    const parent = path.resolve(cwd, dir);
    let entries;
    try {
      entries = await readdir(parent, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (!prefixes.some((prefix) => entry.name.startsWith(prefix))) continue;
      const full = path.join(parent, entry.name);
      if (seen.has(full)) continue;
      try {
        const info = await stat(full);
        if (info.mtimeMs <= cutoff && (await safeRemove(full))) {
          removed.push(path.join(dir, entry.name));
        }
      } catch {
        // Ignore entries disappearing concurrently.
      }
    }
  }
  return removed;
}
