import { expect, test } from "vitest";
import { rollingHistory } from "./browser-history.mjs";
const file = { project: "desktop-chromium", file: "reader.spec.ts", durationMs: 900, tests: 3 };
const fallback = { files: [file] };
function sample(run, durationMs, tests = 3) {
  return {
    run,
    files: [{ ...file, durationMs, tests }],
    retried: [{ ...file, title: "reading", retryDurationMs: 80 }],
  };
}
test("uses median per-case time and counts a retry once per run", () => {
  const a = sample(3, 300);
  const result = rollingHistory([a, a, sample(2, 400, 2), sample(1, 30000)], fallback);
  expect(result.files[0]).toEqual({ ...file, durationMs: 600 });
  expect(result.retries[0]).toMatchObject({ runs: [3, 2, 1], retryMs: 240 });
  expect(result.runs).toEqual([3, 2, 1]);
});
test("keeps the fallback for absent or single observations and isolates engines", () => {
  const a = sample(1, 60);
  const b = sample(2, 120);
  b.files[0].project = "mobile-webkit-smoke";
  b.retried[0].project = "mobile-webkit-smoke";
  expect(rollingHistory([], fallback).files).toEqual([file]);
  expect(rollingHistory([a, b], fallback).files).toEqual([file]);
  expect(rollingHistory([a, b], fallback).retries).toHaveLength(2);
  expect(rollingHistory([a, sample(3, 120)], fallback).files[0].durationMs).toBe(90);
});
