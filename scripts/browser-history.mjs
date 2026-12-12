import { execFile } from "node:child_process";
import { appendFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { buildBrowserTimingBaseline } from "./update-browser-timing-baseline.mjs";
import { summarizeBrowserTimings } from "./report-browser-timings.mjs";

const execute = promisify(execFile);
async function gh(args) {
  const { stdout } = await execute("gh", args, { timeout: 120000 });
  return stdout;
}

// Only successful main pushes supply weights. The current inventory still defines all test identities.
export async function loadRun(run, directory) {
  const destination = path.join(directory, String(run.databaseId));
  await gh([
    "run",
    "download",
    String(run.databaseId),
    "-n",
    "browser-timings",
    "-n",
    "browser-inventory",
    "-D",
    destination,
  ]);
  const read = async (name) => JSON.parse(await readFile(path.join(destination, name), "utf8"));
  const report = await read("browser-timings/e2e-results.json");
  const inventory = await read("browser-inventory/browser-inventory/0.json");
  const baseline = buildBrowserTimingBaseline([report], { inventory, run: run.databaseId, commit: run.headSha });
  const { tests, retried } = summarizeBrowserTimings(report);
  const executed = tests.filter((test) => test.attempts > 0 && test.status !== "skipped");
  return {
    ...baseline,
    retried,
    executed: executed.length,
    firstPasses: executed.filter((test) => test.firstAttemptPassed).length,
  };
}

export function rollingHistory(samples, fallback) {
  const sizes = new Map();
  const costs = new Map();
  const retries = new Map();
  const runs = new Set();
  for (const sample of samples) {
    if (runs.has(sample.run)) continue;
    runs.add(sample.run);
    for (const file of sample.files) {
      const key = JSON.stringify([file.project, file.file]);
      if (!sizes.has(key)) sizes.set(key, file.tests);
      if (!costs.has(key)) costs.set(key, []);
      costs.get(key).push(file.durationMs / file.tests);
    }
    for (const test of sample.retried) {
      const key = JSON.stringify([test.project, test.file, test.title]);
      const entry = retries.get(key) ?? {
        project: test.project,
        file: test.file,
        title: test.title,
        runs: [],
        retryMs: 0,
      };
      entry.runs.push(sample.run);
      entry.retryMs += test.retryDurationMs;
      retries.set(key, entry);
    }
  }
  const files = new Map(fallback.files.map((file) => [JSON.stringify([file.project, file.file]), file]));
  for (const [key, values] of costs) {
    if (values.length < 2) continue;
    values.sort((a, b) => a - b);
    const mid = Math.floor(values.length / 2);
    const median = values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
    const [project, file] = JSON.parse(key);
    files.set(key, { project, file, tests: sizes.get(key), durationMs: median * sizes.get(key) });
  }
  return {
    runs: [...runs],
    files: [...files.values()],
    retries: [...retries.values()].sort((a, b) => b.runs.length - a.runs.length || b.retryMs - a.retryMs),
  };
}

async function prepareHistory() {
  const fallback = JSON.parse(await readFile("scripts/browser-timing-baseline.json", "utf8"));
  const runs = JSON.parse(
    await gh([
      "run",
      "list",
      "--workflow",
      "quality.yml",
      "--branch",
      "main",
      "--event",
      "push",
      "--status",
      "success",
      "--limit",
      "3",
      "--json",
      "databaseId,headSha",
    ]),
  );
  const directory = await mkdtemp(path.join(os.tmpdir(), "browser-history-"));
  const samples = await Promise.allSettled(runs.map((run) => loadRun(run, directory))).finally(() =>
    rm(directory, { recursive: true, force: true }),
  );
  const valid = [];
  for (const [index, result] of samples.entries()) {
    if (result.status === "fulfilled") valid.push(result.value);
    else
      console.warn(
        "History unavailable or incomplete for run",
        runs[index].databaseId,
        result.reason.code ?? result.reason.name,
        result.reason.killed ? "timeout" : "",
      );
  }
  const history = rollingHistory(valid, fallback);
  const summary = [
    "## Browser timing history",
    "",
    "Verified main runs: " + (history.runs.join(", ") || "none"),
    "Files with fewer than two observations use the checked-in schedule or project estimate.",
    "",
    "### Repeated retries by test",
    "",
  ];
  for (const test of history.retries.filter((test) => test.runs.length > 1).slice(0, 20)) {
    const label = (test.project + " " + test.title).replace(/[^\p{L}\p{N} ./-]/gu, " ");
    summary.push(
      "- " + label + " (" + test.runs.length + " runs, " + (test.retryMs / 1000).toFixed(1) + " seconds on retries)",
    );
  }
  console.log(summary.join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join("\n") + "\n");
  await mkdir("output", { recursive: true });
  await writeFile("output/browser-history.json", JSON.stringify(history));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await prepareHistory();
}
