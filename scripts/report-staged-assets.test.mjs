import { Buffer } from "node:buffer";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "vitest";

test("asset review uses staged bytes and textual references without modifying the index", () => {
  const cwd = mkdtempSync(path.join(tmpdir(), "asset review "));
  const env = { ...process.env };
  // A pre-push hook can export the parent repository's Git paths.
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  const run = (command, ...args) => execFileSync(command, args, { cwd, env, encoding: "utf8" });
  const write = (file, data) => writeFileSync(path.join(cwd, file), data);
  const review = () => run(process.execPath, path.resolve("scripts/report-staged-assets.mjs"));
  try {
    run("git", "init", "-q");
    expect(review()).toContain("0 assets");
    write("reader.js", 'load("final copy.PDF"); load("icon.svg");');
    write("final copy.PDF", Buffer.alloc(1024 * 1024));
    write("icon.svg", "<svg/>");
    write("draft.svg", "<svg><!-- draft.svg --></svg>");
    write("binary.dat", Buffer.from("\0draft.svg"));
    run("git", "add", ".");
    const before = run("git", "write-tree");
    write("reader.js", 'load("draft.svg");');
    write("final copy.PDF", "smaller working copy");
    write("unstaged.png", "local");
    const report = review();
    expect(report).toContain("3 assets");
    expect(report).toContain("1.00 MiB | reference found | final copy.PDF");
    expect(report).toContain("review references | draft.svg");
    expect(report).not.toMatch(/icon\.svg|unstaged\.png/);
    expect(run("git", "write-tree")).toBe(before);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
