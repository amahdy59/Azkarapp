import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { mkdtemp, rm } from "node:fs/promises";
import { loadRun } from "./browser-history.mjs";
import { fileURLToPath } from "node:url";
import { qualityMetrics } from "./quality-run-metrics.mjs";

const gh = (args) => JSON.parse(execFileSync("gh", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }));

export function classifyFailedJob(job) {
  const first = job.steps?.find((step) => step.conclusion === "failure");
  if (job.name === "verify") return "Aggregate gate: inspect prerequisite jobs and merged inventory.";
  if (
    first &&
    /^(?:Set up job|Run actions\/(?:checkout|download-artifact|upload-artifact)@|Download exact-commit browser build|Wait for the exact uploaded browser build)/i.test(
      first.name,
    )
  )
    return "Infrastructure candidate: inspect artifact, checkout or runner logs before retry.";
  return "Unknown: inspect first-attempt logs and trace; compare the observed behavior with the product contract.";
}

export function qualityHealth(runs) {
  const decided = runs.filter((run) => run.conclusion === "success" || run.conclusion === "failure");
  const successes = decided.filter((run) => run.conclusion === "success");
  const clean = successes
    .filter((run) => run.attempts === 1)
    .map((run) => run.elapsedSeconds)
    .sort((a, b) => a - b);
  return {
    sampled: runs.length,
    failed: decided.length - successes.length,
    decided: decided.length,
    cancelled: runs.filter((run) => run.conclusion === "cancelled").length,
    rerun: runs.filter((run) => run.attempts > 1).length,
    cleanP50Seconds: clean.length ? clean[Math.ceil(clean.length * 0.5) - 1] : null,
    cleanP95Seconds: clean.length ? clean[Math.ceil(clean.length * 0.95) - 1] : null,
    runnerSeconds: runs.reduce((sum, run) => sum + run.runnerSeconds, 0),
  };
}

function jobsFor(run, attempt) {
  return gh([
    "api",
    "--paginate",
    "--slurp",
    `repos/{owner}/{repo}/actions/runs/${run}/attempts/${attempt}/jobs?per_page=100`,
  ]).flatMap((page) => page.jobs);
}

async function fiveRunBaseline() {
  const runs = gh([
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
    "5",
    "--json",
    "databaseId,headSha,createdAt,updatedAt,attempt,conclusion",
  ]);
  const directory = await mkdtemp(path.join(os.tmpdir(), "quality-baseline-"));
  const rows = [];
  try {
    for (const run of runs) {
      const browser = await loadRun(run, directory);
      const jobs = [];
      for (let attempt = 1; attempt <= run.attempt; attempt++) jobs.push(...jobsFor(run.databaseId, attempt));
      const metrics = qualityMetrics(run, jobs);
      rows.push({
        run: run.databaseId,
        inventory: browser.tests,
        elapsed: metrics.elapsedSeconds / 60,
        runner: metrics.runnerSeconds / 60,
        firstPassRate: (100 * browser.firstPasses) / browser.executed,
      });
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
  return formatFiveRunBaseline(rows);
}

export function formatFiveRunBaseline(rows) {
  if (rows.length !== 5) throw new Error("Five verified full main runs are required.");
  const median = (field) => rows.map((row) => row[field]).sort((a, b) => a - b)[2];
  return [
    "## Five successful full main pushes",
    "",
    "| Quality run | Inventory | Elapsed min | Runner min | First-attempt pass |",
    "| --- | ---: | ---: | ---: | ---: |",
    ...rows.map((row) =>
      [row.run, row.inventory, row.elapsed.toFixed(2), row.runner.toFixed(2), row.firstPassRate.toFixed(3) + "%"].join(
        " | ",
      ),
    ),
    [
      "Median",
      "",
      median("elapsed").toFixed(2),
      median("runner").toFixed(2),
      median("firstPassRate").toFixed(3) + "%",
    ].join(" | "),
  ].join("\n");
}

function report() {
  if (process.argv[2] === "--triage") {
    const [id, attempt] = process.argv.slice(3);
    if (![id, attempt].every((value) => /^[1-9]\d*$/.test(value ?? "")))
      throw new Error("Supply a run ID and attempt.");
    const jobs = jobsFor(id, attempt).filter((job) => job.conclusion === "failure");
    return [
      "## Quality failure triage",
      ...jobs.map((job) => `- [Job ${job.id}](${job.html_url}) — ${classifyFailedJob(job)}`),
      "",
      "Record a confirmed product defect, outdated test, infrastructure failure, intermittent behavior or unknown cause with its evidence before editing an assertion.",
    ].join("\n");
  }
  const fields = "databaseId,headSha,createdAt,updatedAt,attempt,conclusion";
  const runs = gh([
    "run",
    "list",
    "--workflow",
    "quality.yml",
    "--branch",
    "main",
    "--event",
    "push",
    "--status",
    "completed",
    "--limit",
    "20",
    "--json",
    fields,
  ]);
  const metrics = runs.map((run) => {
    const jobs = [];
    for (let i = 1; i <= run.attempt; i++) jobs.push(...jobsFor(run.databaseId, i));
    return qualityMetrics(run, jobs);
  });
  const summary = qualityHealth(metrics);
  const since = new Date(Date.now() - 28 * 86400000).toISOString();
  const issues = gh([
    "api",
    "--paginate",
    "--slurp",
    `repos/{owner}/{repo}/issues?state=all&labels=bug&since=${since}&per_page=100`,
  ])
    .flat()
    .filter(
      (issue) => !issue.pull_request && issue.created_at >= since && issue.title.startsWith("[Production defect]"),
    );
  return [
    "## Main push quality trends",
    "",
    `Last ${summary.sampled} completed main pushes. ${summary.failed} failed out of ${summary.decided} decided runs, ${summary.cancelled} cancelled and ${summary.rerun} reran.`,
    `First-attempt successful workflow duration (seconds): p50 ${summary.cleanP50Seconds ?? "unavailable"}, p95 ${summary.cleanP95Seconds ?? "unavailable"}. Total runner minutes across the sample: ${(summary.runnerSeconds / 60).toFixed(1)}.`,
    `Production defects reported through the issue form in the past 28 days: ${issues.length}. This counts recorded reports; the actual escaped-defect total requires incident reconciliation.`,
    "",
    "Per-run browser summaries contain first-attempt rates and retry seconds. Compare the same inventory, platform and run type before accepting an improvement.",
  ].join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = process.argv[2] === "--five-runs" ? await fiveRunBaseline() : report();
  console.log(result);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, result + "\n");
}
