import { mkdir, mkdtemp, rm, utimes, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, test } from "vitest";
import { protectArtifact, pruneStaleArtifacts } from "./clean-stale-artifacts.mjs";

const workspaces = [];
async function workspace() {
  const dir = await mkdtemp(path.join(os.tmpdir(), "azkar-clean-artifacts-"));
  workspaces.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(workspaces.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

test("removes owned paths immediately and prunes only stale ephemeral build/coverage directories", async () => {
  const cwd = await workspace();
  const now = Date.now();
  const old = new Date(now - 3 * 60 * 60 * 1000);
  const dirs = {
    owned: "output/check-build-999",
    staleCheck: "output/check-build-111",
    freshCheck: "output/check-build-222",
    staleBrowser: "output/browser-build-4199",
    staleCoverage: "coverage/check-111",
    keepCi: "output/ci-47541915819",
    keepRuns: "output/browser-runs/run-1",
    keepCoverage: "coverage/lcov-report",
  };
  for (const rel of Object.values(dirs)) {
    const full = path.join(cwd, rel);
    await mkdir(full, { recursive: true });
    await writeFile(path.join(full, "file.txt"), "data");
  }
  for (const rel of [
    dirs.staleCheck,
    dirs.staleBrowser,
    dirs.staleCoverage,
    dirs.keepCi,
    dirs.keepRuns,
    dirs.keepCoverage,
  ]) {
    await utimes(path.join(cwd, rel), old, old);
  }

  const removed = await pruneStaleArtifacts({ cwd, now, include: [dirs.owned] });
  expect(removed).toContain(dirs.owned);
  expect(removed).toContain(path.join("output", "check-build-111"));
  expect(removed).toContain(path.join("output", "browser-build-4199"));
  expect(removed).toContain(path.join("coverage", "check-111"));
  expect(removed).not.toContain(path.join("output", "check-build-222"));
  expect(removed).not.toContain(path.join("output", "ci-47541915819"));
  expect(removed).not.toContain(path.join("output", "browser-runs"));
  expect(removed).not.toContain(path.join("coverage", "lcov-report"));
});

test("preserves old build and coverage directories while their owning runner is alive", async () => {
  const cwd = await workspace();
  const now = Date.now();
  const old = new Date(now - 3 * 60 * 60 * 1000);
  const browser = path.join("output", "browser-build-4199");
  const coverage = path.join("coverage", "check-123");
  for (const dir of [browser, coverage]) {
    const target = path.join(cwd, dir);
    await mkdir(target, { recursive: true });
    await protectArtifact(target);
    await utimes(target, old, old);
  }

  expect(await pruneStaleArtifacts({ cwd, now })).toEqual([]);
  expect(await pruneStaleArtifacts({ cwd, now, include: [browser] })).toEqual([browser]);

  await writeFile(path.join(cwd, `${coverage}.owner`), "invalid");
  expect(await pruneStaleArtifacts({ cwd, now })).toEqual([coverage]);
});
