import { expect, test } from "vitest";
import { affectedBrowserSelection, mainPushRange } from "./run-affected-browser-tests.mjs";

const selects = (selection, file) => selection.filters.some((filter) => new RegExp(filter).test(file));

test("deduplicates exact changed specs and reuses the existing feature suites", () => {
  const selection = affectedBrowserSelection([
    "e2e/card-hover-feedback.spec.ts",
    "e2e/card-hover-feedback.spec.ts",
    "src/app/learning/learningAssets.ts",
    "src/app/screens/LearningReaderScreen.tsx",
    "e2e/baseline-capture.spec.ts",
    "src/app/screens/HomeScreen.test.tsx",
    "docs/TESTING_AND_DEPLOYMENT.md",
  ]);
  expect(selection.features).toEqual(["learning"]);
  expect(selection.shared).toEqual([]);
  expect(selects(selection, "e2e/card-hover-feedback.spec.ts")).toBe(true);
  expect(selects(selection, "e2e/card-hover-feedback.spec.ts.old")).toBe(false);
  expect(selects(selection, "e2e/worship-mobile-guide.spec.ts")).toBe(true);
  expect(selects(selection, "e2e/home-prayer-overview.spec.ts")).toBe(false);
  expect(selects(selection, "e2e/baseline-capture.spec.ts")).toBe(false);
});

test("falls back to a removed spec's owning feature and covers shared changes with representative smoke", () => {
  const files = ["e2e/book-retired.spec.ts", "e2e/helpers/home-overview.ts", "src/app/App.tsx"];
  const selection = affectedBrowserSelection(files, (file) => file !== files[0]);
  expect(selection.features).toEqual(["learning"]);
  expect(selection.shared).toEqual(["e2e/helpers/home-overview.ts", "src/app/App.tsx"]);
  expect(selects(selection, "e2e/accessibility.spec.ts")).toBe(true);
  expect(selects(selection, "e2e/offline-core.spec.ts")).toBe(true);
  expect(selection.filters).not.toContain(`${RegExp.escape(files[0])}$`);
});

test("tooling, documentation and unit-only edits do not select browser suites", () => {
  expect(
    affectedBrowserSelection([
      ".github/workflows/quality.yml",
      "scripts/browser-timing-baseline.json",
      "docs/TESTING_AND_DEPLOYMENT.md",
      "src/app/App.test.tsx",
    ]).filters,
  ).toEqual([]);
});

test("pre-push selects only the checked-out update to the remote main ref", () => {
  const base = "a".repeat(40);
  const tip = "b".repeat(40);
  const empty = "0".repeat(40);
  const refs = `refs/tags/v1 ${tip} refs/tags/v1 ${empty}\nrefs/heads/codex/change ${tip} refs/heads/main ${base}\n`;
  expect(mainPushRange(refs, tip)).toEqual({ base, tip });
  expect(mainPushRange(refs, base)).toBeNull();
  expect(mainPushRange(`(delete) ${empty} refs/heads/main ${base}\n`, tip)).toBeNull();
  expect(mainPushRange(`refs/heads/main ${tip} refs/heads/main ${empty}\n`, tip)).toBeNull();
});
