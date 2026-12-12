import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pullRequestDiff, pullRequestFilters } from "./run-affected-browser-tests.mjs";
import { scheduleBrowserTests } from "./schedule-browser-tests.mjs";

export function browserInventory(report) {
  if (!Array.isArray(report.suites)) throw new Error("Expected Playwright inventory JSON.");
  const ids = [];
  function visit(suites) {
    for (const suite of suites) {
      for (const spec of suite.specs ?? []) {
        if (!spec.id) throw new Error("Missing test identity.");
        for (const test of spec.tests ?? []) ids.push(`${test.projectName}:${spec.id}`);
      }
      visit(suite.suites ?? []);
    }
  }
  visit(report.suites);
  return ids;
}

/** Prove sharding changes scheduling, never the set of release assertions. */
export function verifyBrowserShards(full, shards) {
  const expected = browserInventory(full);
  const actual = shards.flatMap(browserInventory);
  if (expected.length === 0 || shards.length === 0) throw new Error("An empty inventory cannot prove coverage.");
  if (new Set(expected).size !== expected.length || new Set(actual).size !== actual.length) {
    throw new Error("Duplicate test identities in the full or sharded inventory.");
  }
  const expectedSet = new Set(expected);
  const actualSet = new Set(actual);
  const missing = expected.filter((id) => !actualSet.has(id));
  const extra = actual.filter((id) => !expectedSet.has(id));
  if (missing.length || extra.length)
    throw new Error(`Shard coverage mismatch: ${missing.length} missing, ${extra.length} extra.`);
  return { tests: expected.length, shardCounts: shards.map((report) => browserInventory(report).length) };
}

export async function runLimitedPool(tasks, concurrency) {
  const results = new Array(tasks.length);
  let next = 0;
  const workerCount = Math.max(1, Math.min(concurrency, tasks.length));
  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (next < tasks.length) {
        const index = next++;
        results[index] = await tasks[index]();
      }
    }),
  );
  return results;
}

function collectList(cli, args, filename, shardLabel) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args], {
      stdio: ["ignore", "ignore", "pipe"],
      env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: filename },
    });
    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.once("error", (error) => {
      reject(new Error(`Inventory collection failed for shard ${shardLabel}: ${error.message}`));
    });
    child.once("close", (code) => {
      if (code === 0) resolve(filename);
      else reject(new Error(`Inventory collection failed for shard ${shardLabel}: ${stderr.trim() || `exit ${code}`}`));
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    let [fullPath, ...shardPaths] = process.argv.slice(2);
    if (fullPath === "--collect") {
      const require = createRequire(import.meta.url);
      const cli = path.join(path.dirname(require.resolve("@playwright/test/package.json")), "cli.js");
      const directory = "output/browser-inventory";
      await mkdir(directory, { recursive: true });
      await mkdir("output/browser-schedule", { recursive: true });
      const fullFilename = path.resolve(directory, "0.json");
      await collectList(cli, ["test", "--list", "--reporter=json"], fullFilename, "0");
      const baseline = JSON.parse(await readFile("scripts/browser-timing-baseline.json", "utf8"));
      const priority = pullRequestFilters(pullRequestDiff(process.env.BROWSER_PR_BASE));
      const inventory = JSON.parse(await readFile(fullFilename, "utf8"));
      const partitions = scheduleBrowserTests(inventory, baseline, undefined, priority);
      const feedback = partitions.find((partition) => partition.name === "pr-feedback");
      let schedule = feedback ? [feedback] : partitions;
      // Keep PR eligibility independent of historical runtime noise.
      if (!feedback && process.env.BROWSER_HISTORY_FILE) {
        const history = JSON.parse(await readFile(process.env.BROWSER_HISTORY_FILE, "utf8"));
        schedule = scheduleBrowserTests(inventory, history);
      }
      if (feedback) {
        // Enumerate the PR contract independently of the scheduled file list.
        // Other events and broad PR diffs keep the complete five-project inventory.
        await collectList(
          cli,
          [
            "test",
            "--list",
            "--reporter=json",
            "--project=desktop-chromium",
            ...priority.map((pattern) => pattern.source),
          ],
          fullFilename,
          "PR core and affected tests",
        );
      }
      await Promise.all(
        schedule.map((entry) => writeFile(`output/browser-schedule/${entry.name}.txt`, entry.files.join("\n") + "\n")),
      );
      await writeFile("output/browser-schedule/summary.json", JSON.stringify(schedule, null, 2) + "\n");
      const shardTasks = schedule.map((partition, index) => () => {
        const shard = index + 1;
        const filename = path.resolve(directory, `${shard}.json`);
        const selection = [
          `--test-list=output/browser-schedule/${partition.name}.txt`,
          ...partition.projects.split(",").map((project) => `--project=${project}`),
        ];
        return collectList(cli, ["test", "--list", "--reporter=json", ...selection], filename, String(shard));
      });
      const concurrency = Math.max(2, Math.min(6, os.cpus().length));
      fullPath = fullFilename;
      shardPaths = await runLimitedPool(shardTasks, concurrency);
    }
    if (!fullPath || shardPaths.length === 0)
      throw new Error("Supply a full inventory followed by every shard inventory.");
    const reports = await Promise.all(
      [fullPath, ...shardPaths].map(async (filename) => JSON.parse(await readFile(filename, "utf8"))),
    );
    console.log(JSON.stringify(verifyBrowserShards(reports[0], reports.slice(1))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
