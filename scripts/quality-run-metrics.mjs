import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function qualityMetrics(run, jobs) {
  const unique = [...new Map(jobs.map((job) => [job.id, job])).values()].filter(
    (job) => job.started_at && job.completed_at && job.conclusion !== "skipped",
  );
  const elapsed = (start, end) => Math.max(0, Date.parse(end) - Date.parse(start));
  const failedSteps = unique
    .flatMap((job) => job.steps ?? [])
    .filter((step) => step.conclusion === "failure" && step.completed_at);
  const firstFailure = failedSteps.map((step) => elapsed(run.createdAt, step.completed_at));
  return {
    run: run.databaseId,
    sha: run.headSha,
    conclusion: run.conclusion,
    attempts: run.attempt,
    elapsedSeconds: elapsed(run.createdAt, run.updatedAt) / 1000,
    runnerSeconds: unique.reduce((sum, job) => sum + elapsed(job.started_at, job.completed_at), 0) / 1000,
    firstFailedStepSeconds: firstFailure.length ? Math.min(...firstFailure) / 1000 : null,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const gh = (args) => JSON.parse(execFileSync("gh", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }));
  const runs = gh([
    "run",
    "list",
    "--workflow",
    "quality.yml",
    "--branch",
    "main",
    "--status",
    "completed",
    "--limit",
    "20",
    "--json",
    "databaseId,headSha,createdAt,updatedAt,attempt,conclusion",
  ]);
  for (const run of runs) {
    const jobs = [];
    for (let attempt = 1; attempt <= run.attempt; attempt++) {
      const pages = gh([
        "api",
        "--paginate",
        "--slurp",
        `repos/{owner}/{repo}/actions/runs/${run.databaseId}/attempts/${attempt}/jobs?per_page=100`,
      ]);
      for (const page of pages) jobs.push(...page.jobs);
    }
    console.log(JSON.stringify(qualityMetrics(run, jobs)));
  }
}
