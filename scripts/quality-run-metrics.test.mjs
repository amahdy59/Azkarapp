import { test, expect } from "vitest";
import { qualityMetrics } from "./quality-run-metrics.mjs";

test("sums overlapping runner time and reruns, preserving the first failed step", () => {
  const start = "2026-12-11T10:00:00Z";
  const end = "2026-12-11T10:01:00Z";
  const first = {
    id: 1,
    started_at: start,
    completed_at: end,
    steps: [{ conclusion: "failure", completed_at: "2026-12-11T10:00:40Z" }],
  };
  expect(
    qualityMetrics({ createdAt: start, updatedAt: end }, [first, first, { ...first, id: 2, steps: [] }]),
  ).toMatchObject({
    runnerSeconds: 120,
    elapsedSeconds: 60,
    firstFailedStepSeconds: 40,
  });
});
