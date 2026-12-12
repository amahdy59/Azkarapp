import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Include every attempt: retries consume time even when the final attempt passes. */
export function summarizeBrowserTimings(report) {
  if (
    !Array.isArray(report.suites) ||
    !report.stats ||
    !["duration", "unexpected", "flaky", "skipped"].every(
      (name) => Number.isFinite(report.stats[name]) && report.stats[name] >= 0,
    )
  ) {
    throw new Error("Expected a Playwright JSON report with suites and stats.");
  }
  const tests = [];
  function visit(suites, parents = []) {
    for (const suite of suites) {
      const titles = [...parents, suite.title].filter(Boolean);
      for (const spec of suite.specs ?? []) {
        for (const test of spec.tests ?? []) {
          const results = test.results ?? [];
          tests.push({
            title: [...titles, spec.title].join(" > "),
            file: spec.file ?? suite.file ?? titles[0] ?? "unknown",
            ...(Number.isInteger(spec.line) && spec.line > 0 ? { line: spec.line } : {}),
            project: test.projectName,
            status: test.status,
            durationMs: results.reduce((total, result) => total + (result.duration ?? 0), 0),
            attempts: results.length,
            firstAttemptPassed: results[0]?.status === (test.expectedStatus ?? "passed"),
            retryDurationMs: results.slice(1).reduce((total, result) => total + (result.duration ?? 0), 0),
          });
        }
      }
      visit(suite.suites ?? [], titles);
    }
  }
  visit(report.suites);
  tests.sort((a, b) => b.durationMs - a.durationMs || a.title.localeCompare(b.title));
  function groupBy(key) {
    const groups = new Map();
    for (const test of tests) {
      const name = test[key];
      const group = groups.get(name) ?? { name, tests: 0, durationMs: 0, attempts: 0, retriedTests: 0 };
      group.tests += 1;
      group.durationMs += test.durationMs;
      group.attempts += test.attempts;
      if (test.attempts > 1) group.retriedTests += 1;
      groups.set(name, group);
    }
    return [...groups.values()].sort((a, b) => b.durationMs - a.durationMs || a.name.localeCompare(b.name));
  }
  return {
    wallTimeMs: report.stats.duration,
    tests,
    projects: groupBy("project"),
    files: groupBy("file"),
    retried: tests.filter((test) => test.attempts > 1),
    unexpected: report.stats.unexpected,
    flaky: report.stats.flaky,
    skipped: report.stats.skipped,
    errors: report.errors ?? [],
  };
}

export function browserStepTimings(report) {
  const groups = new Map();
  function steps(items, project) {
    for (const step of items ?? []) {
      if (step.title?.startsWith("Prayer ")) {
        const key = JSON.stringify([project, step.title]);
        const group = groups.get(key) ?? { project, title: step.title, count: 0, durationMs: 0 };
        group.count++;
        group.durationMs += step.duration ?? 0;
        groups.set(key, group);
      } else steps(step.steps, project);
    }
  }
  function visit(suites) {
    for (const suite of suites ?? []) {
      for (const spec of suite.specs ?? [])
        for (const test of spec.tests ?? [])
          for (const result of test.results ?? []) steps(result.steps, test.projectName);
      visit(suite.suites);
    }
  }
  visit(report.suites);
  return [...groups.values()].sort((a, b) => b.durationMs - a.durationMs);
}

const cell = (value) => String(value).replace(/[\r\n|`<>]/g, " ");

/** One readable Actions summary, with the complete attempts retained in JSON. */
export function browserTimingMarkdown(summary) {
  const executed = summary.tests.filter((test) => test.attempts > 0 && test.status !== "skipped");
  const firstPasses = executed.filter((test) => test.firstAttemptPassed).length;
  const rate = executed.length ? `${((100 * firstPasses) / executed.length).toFixed(1)}%` : "n/a";
  const retrySeconds = summary.tests.reduce((sum, test) => sum + test.retryDurationMs, 0) / 1000;
  const lines = [
    "## Browser verification",
    "",
    `${summary.tests.length} identities; ${summary.unexpected} failed, ${summary.flaky} flaky, ${summary.skipped} skipped, ${summary.errors.length} runner errors.`,
    `First-attempt pass rate: **${rate}** (${firstPasses}/${executed.length}); retry test time: **${retrySeconds.toFixed(1)}s**.`,
    "",
    "| Project | Tests | Attempts | Total test seconds |",
    "| --- | ---: | ---: | ---: |",
    ...summary.projects.map(
      (group) =>
        `| ${cell(group.name)} | ${group.tests} | ${group.attempts} | ${(group.durationMs / 1000).toFixed(1)} |`,
    ),
    "",
    "### Failures and retries",
    "",
    "Traces include the original failed attempt and failed retries in `browser-blob-*`; failure screenshots/context are in `browser-failure-evidence-*`. Full results are in `browser-timings*`.",
    "",
  ];
  for (const test of summary.tests.filter((test) => test.status === "unexpected" || test.attempts > 1)) {
    const file = cell(test.file.replaceAll("\\", "/"));
    const location = test.line ? `${file}:${test.line}` : file;
    lines.push(
      `- **${cell(test.status)}** [${cell(test.project)}] ${cell(test.title)} (${test.attempts} attempts). Reproduce: \`pnpm test:e2e ${location} --project=${cell(test.project)} --retries=0\``,
    );
  }
  for (const error of summary.errors) lines.push(`- Runner error: ${cell(error.message ?? "Unknown error")}`);
  lines.push("", "### Slowest tests", "", "| Project | Test | Seconds including retries |", "| --- | --- | ---: |");
  for (const test of summary.tests.slice(0, 10))
    lines.push(`| ${cell(test.project)} | ${cell(test.title)} | ${(test.durationMs / 1000).toFixed(1)} |`);
  return lines.join("\n") + "\n";
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const filename = process.argv[2] ?? "output/e2e-results.json";
    const summary = summarizeBrowserTimings(JSON.parse(await readFile(filename, "utf8")));
    if (process.env.GITHUB_STEP_SUMMARY)
      await appendFile(process.env.GITHUB_STEP_SUMMARY, browserTimingMarkdown(summary));
    console.log(
      `Browser wall time: ${(summary.wallTimeMs / 1000).toFixed(1)}s; ${summary.unexpected} failed, ${summary.flaky} flaky, ${summary.skipped} skipped, ${summary.errors.length} run errors.`,
    );
    console.log("Slowest tests (total time across attempts):");
    for (const test of summary.tests.slice(0, 10)) {
      console.log(
        `${(test.durationMs / 1000).toFixed(1)}s  [${test.project}] ${test.title} (${test.status}, ${test.attempts} attempts)`,
      );
    }
    console.log("Browser totals (test time, not elapsed wall time):");
    for (const group of summary.projects) {
      console.log(
        `${(group.durationMs / 1000).toFixed(1)}s  ${group.name}: ${group.tests} tests, ${group.attempts} attempts`,
      );
    }
    const steps = browserStepTimings(JSON.parse(await readFile(filename, "utf8")));
    console.log("Named prayer steps including retries:");
    for (const step of steps)
      console.log(
        `${(step.durationMs / 1000).toFixed(1)}s [${step.project}] ${step.title}: ${step.count} observations`,
      );
    if (process.env.GITHUB_STEP_SUMMARY && steps.length)
      await appendFile(
        process.env.GITHUB_STEP_SUMMARY,
        "\n### Prayer step profile\n\n| Project | Step | Observations | Seconds |\n| --- | --- | ---: | ---: |\n" +
          steps
            .map(
              (step) =>
                `| ${cell(step.project)} | ${cell(step.title)} | ${step.count} | ${(step.durationMs / 1000).toFixed(1)} |`,
            )
            .join("\n") +
          "\n",
      );
    console.log("Most expensive files:");
    for (const group of summary.files.slice(0, 10)) {
      console.log(`${(group.durationMs / 1000).toFixed(1)}s  ${group.name}: ${group.tests} tests`);
    }
    if (summary.retried.length > 0) {
      console.log("Retried tests:");
      for (const test of summary.retried) console.log(`[${test.project}] ${test.title}`);
    }
    for (const error of summary.errors) console.error(error.message ?? "Browser runner error");
    process.exitCode = summary.unexpected > 0 || summary.errors.length > 0 ? 1 : 0;
  } catch (error) {
    console.error(`Cannot read browser timings: ${error.message}. Run browser tests first or supply a report path.`);
    process.exitCode = 1;
  }
}
