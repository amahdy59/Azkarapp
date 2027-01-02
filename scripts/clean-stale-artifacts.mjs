import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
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

// Keep ownership beside the output because Vite clears the output before writing a build.
const ownerFile = (target) => `${target}.owner`;

export async function protectArtifact(target) {
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(ownerFile(target), String(process.pid));
}

async function hasLiveOwner(target) {
  let pid;
  try {
    pid = Number(await readFile(ownerFile(target), "utf8"));
  } catch (error) {
    return error.code !== "ENOENT";
  }
  if (!Number.isSafeInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code !== "ESRCH";
  }
}

async function removeArtifact(target) {
  if (!(await safeRemove(target))) return false;
  await safeRemove(ownerFile(target));
  return true;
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
    if (await removeArtifact(full)) removed.push(relative);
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
        if (info.mtimeMs <= cutoff && !(await hasLiveOwner(full)) && (await removeArtifact(full))) {
          removed.push(path.join(dir, entry.name));
        }
      } catch {
        // Ignore entries disappearing concurrently.
      }
    }
  }
  return removed;
}
