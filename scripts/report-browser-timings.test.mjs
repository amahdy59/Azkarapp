import { expect, test } from "vitest";
import { browserStepTimings, browserTimingMarkdown, summarizeBrowserTimings } from "./report-browser-timings.mjs";

test("ranks nested tests across projects and counts failed retry attempts", () => {
  const report = {
    stats: { duration: 9000, unexpected: 1, flaky: 1, skipped: 1 },
    suites: [
      {
        title: "reader.spec.ts",
        suites: [
          {
            title: "offline",
            specs: [
              {
                title: "persists progress",
                tests: [
                  {
                    projectName: "chromium",
                    status: "flaky",
                    results: [{ duration: 4000 }, { duration: 2000 }],
                  },
                  { projectName: "webkit", status: "unexpected", results: [{ duration: 5000 }] },
                ],
              },
              { title: "optional", tests: [{ projectName: "chromium", status: "skipped", results: [] }] },
            ],
          },
        ],
      },
    ],
  };
  const summary = summarizeBrowserTimings(report);
  expect(summary.wallTimeMs).toBe(9000);
  expect(summary.tests.map(({ durationMs }) => durationMs)).toEqual([6000, 5000, 0]);
  expect(summary.retried).toEqual([
    {
      title: "reader.spec.ts > offline > persists progress",
      file: "reader.spec.ts",
      project: "chromium",
      status: "flaky",
      durationMs: 6000,
      attempts: 2,
      firstAttemptPassed: false,
      retryDurationMs: 2000,
    },
  ]);
  expect(summary).toMatchObject({ unexpected: 1, flaky: 1, skipped: 1 });
  expect(summary.projects).toEqual([
    { name: "chromium", tests: 2, durationMs: 6000, attempts: 2, retriedTests: 1 },
    { name: "webkit", tests: 1, durationMs: 5000, attempts: 1, retriedTests: 0 },
  ]);
  expect(summary.files).toEqual([
    { name: "reader.spec.ts", tests: 3, durationMs: 11000, attempts: 3, retriedTests: 1 },
  ]);
});

test("summaries expose first-attempt failures, retries and reproduction commands", () => {
  const summary = summarizeBrowserTimings({
    stats: { duration: 3000, unexpected: 0, flaky: 1, skipped: 0 },
    suites: [
      {
        file: "reading.spec.ts",
        specs: [
          {
            title: "first pass",
            tests: [{ projectName: "chromium", status: "expected", results: [{ status: "passed", duration: 1000 }] }],
          },
          {
            title: "retry | <div>",
            line: 42,
            tests: [
              {
                projectName: "webkit",
                status: "flaky",
                results: [
                  { status: "failed", duration: 1000 },
                  { status: "passed", duration: 500 },
                ],
              },
            ],
          },
        ],
      },
    ],
  });
  const markdown = browserTimingMarkdown(summary);
  expect(markdown).toContain("**50.0%** (1/2)");
  expect(markdown).toContain("**0.5s**");
  expect(markdown).toContain("pnpm test:e2e reading.spec.ts:42 --project=webkit --retries=0");
  expect(markdown).toContain("**flaky**");
  expect(markdown).not.toContain("<div>");
  expect(
    browserTimingMarkdown(
      summarizeBrowserTimings({
        suites: [],
        stats: { duration: 0, unexpected: 0, flaky: 0, skipped: 0 },
        errors: [{ message: "Preview failed" }],
      }),
    ),
  ).toContain("Runner error: Preview failed");
});

test("handles an empty run and rejects unrelated JSON instead of reporting success", () => {
  expect(
    summarizeBrowserTimings({ suites: [], stats: { duration: 0, unexpected: 0, flaky: 0, skipped: 0 } }).tests,
  ).toEqual([]);
  expect(() => summarizeBrowserTimings({})).toThrow("Expected a Playwright JSON report");
  expect(() => summarizeBrowserTimings({ suites: [], stats: {} })).toThrow("Expected a Playwright JSON report");
});

test("retains global runner errors when no individual test could start", () => {
  const errors = [{ message: "Preview server failed to start" }];
  const summary = summarizeBrowserTimings({
    suites: [],
    stats: { duration: 1000, unexpected: 0, flaky: 0, skipped: 0 },
    errors,
  });
  expect(summary.tests).toEqual([]);
  expect(summary.errors).toEqual(errors);
});

test("profiles named prayer work across attempts without counting nested steps twice", () => {
  const report = {
    suites: [
      {
        specs: [
          {
            tests: [
              {
                projectName: "webkit",
                results: [
                  {
                    steps: [
                      {
                        title: "wrapper",
                        steps: [
                          { title: "Prayer setup", duration: 80, steps: [{ title: "Prayer nested", duration: 70 }] },
                        ],
                      },
                    ],
                  },
                  { steps: [{ title: "Prayer setup", duration: 20 }] },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
  expect(browserStepTimings(report)).toEqual([{ project: "webkit", title: "Prayer setup", count: 2, durationMs: 100 }]);
  expect(browserStepTimings({})).toEqual([]);
});
