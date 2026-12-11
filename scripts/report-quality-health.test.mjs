import { expect, test } from "vitest";
import { classifyFailedJob, qualityHealth } from "./report-quality-health.mjs";

test("keeps setup failures, aggregate failures and unresolved application/test failures distinct", () => {
  const job = (name, step) => ({ name, steps: [{ name: step, conclusion: "failure" }] });
  expect(classifyFailedJob(job("browser", "Run actions/download-artifact@v8"))).toMatch(/Infrastructure candidate/);
  expect(classifyFailedJob(job("browser", "Setup and test complete browser shard"))).toMatch(/^Unknown/);
  expect(classifyFailedJob(job("verify", "Validate inventory"))).toMatch(/Aggregate/);
});

test("uses clean successes for percentiles and preserves cancelled and rerun costs", () => {
  const rows = [
    ["success", 1, 20],
    ["success", 1, 40],
    ["success", 2, 90],
    ["failure", 1, 30],
    ["cancelled", 1, 5],
  ].map(([conclusion, attempts, elapsedSeconds]) => ({
    conclusion,
    attempts,
    elapsedSeconds,
    runnerSeconds: elapsedSeconds * 2,
  }));
  expect(qualityHealth(rows)).toEqual({
    sampled: 5,
    decided: 4,
    failed: 1,
    cancelled: 1,
    rerun: 1,
    cleanP50Seconds: 20,
    cleanP95Seconds: 40,
    runnerSeconds: 370,
  });
  expect(qualityHealth([]).cleanP95Seconds).toBeNull();
});
