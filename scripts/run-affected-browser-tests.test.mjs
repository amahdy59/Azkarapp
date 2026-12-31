import { expect, test } from "vitest";
import {
  affectedBrowserSelection,
  mainPushRange,
  pullRequestDiff,
  pullRequestFilters,
  withoutCoreSmoke,
  verifyMainPushCheckout,
} from "./run-affected-browser-tests.mjs";

const selects = (selection, file) => selection.filters.some((filter) => new RegExp(filter).test(file));

test("replays historical Tafsir and reader-options fixes with core smoke and defaults broad changes to full", () => {
  for (const spec of ["e2e/tafsir-overlay-geometry.spec.ts", "e2e/mushaf-reader-options.spec.ts"]) {
    const filters = pullRequestFilters([spec]);
    for (const file of [
      spec,
      "e2e/navigation.spec.ts",
      "e2e/offline-core.spec.ts",
      "e2e/legal-pages.spec.ts",
      "e2e/settings-experience.spec.ts",
    ])
      expect(filters.some((filter) => filter.test(file))).toBe(true);
    for (const shared of ["src/app/i18n/en.ts", "public/sw.js", "new-path", ".github/workflows/quality.yml"])
      expect(pullRequestFilters([spec, shared])).toEqual([]);
  }
  expect(pullRequestFilters(["e2e/removed.spec.ts"], () => false)).toEqual([]);
  expect(pullRequestFilters(pullRequestDiff(undefined))).toEqual([]);
});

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

test("removes core smoke suites from the second local run", () => {
  const selection = affectedBrowserSelection(["src/app/App.tsx"]);
  const deduplicated = withoutCoreSmoke(selection);
  for (const spec of [
    "e2e/settings-experience.spec.ts",
    "e2e/navigation.spec.ts",
    "e2e/legal-pages.spec.ts",
    "e2e/offline-core.spec.ts",
  ])
    expect(selects(deduplicated, spec)).toBe(false);
  expect(selects(deduplicated, "e2e/accessibility.spec.ts")).toBe(true);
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

test("quiz content edits keep the Home learning browser coverage selected", () => {
  const deck = "src/app/content/quranWordQuiz.data.json";
  const selection = affectedBrowserSelection([deck]);
  expect(selection.features).toEqual(["home", "learning"]);
  expect(selects(selection, "e2e/home-learning-entry.spec.ts")).toBe(true);
  expect(pullRequestFilters([deck]).some((filter) => filter.test("e2e/offline-core.spec.ts"))).toBe(true);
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

test("source and audio fixtures under docs select their feature browser checks", () => {
  const selection = affectedBrowserSelection([
    "docs/external-sources/book-source-corrections.json",
    "docs/audio/timing-assets/new.bin",
    "docs/NOTIFICATION_HADITH_REVIEW_V2_2026_11_05.md",
  ]);
  expect(selection.features).toEqual(["audio", "learning", "reminders"]);
  expect(selects(selection, "e2e/wird-remaining-source.spec.ts")).toBe(true);
  expect(selects(selection, "e2e/audio-track-sync.spec.ts")).toBe(true);
  expect(selects(selection, "e2e/reminder-reliability.spec.ts")).toBe(true);
});

test("pre-push selects only the update to the remote main ref", () => {
  const base = "a".repeat(40);
  const tip = "b".repeat(40);
  const empty = "0".repeat(40);
  const refs = `refs/tags/v1 ${tip} refs/tags/v1 ${empty}\nrefs/heads/codex/change ${tip} refs/heads/main ${base}\n`;
  expect(mainPushRange(refs)).toEqual({ base, tip });
  expect(mainPushRange(`(delete) ${empty} refs/heads/main ${base}\n`)).toBeNull();
  expect(mainPushRange(`refs/heads/main ${tip} refs/heads/main ${empty}\n`)).toEqual({ base: null, tip });
});

test("main verification fails with an unrelated checkout or pending edits", () => {
  expect(() => verifyMainPushCheckout("candidate", "candidate", "")).not.toThrow();
  expect(() => verifyMainPushCheckout("candidate", "other", "")).toThrow("Check out commit candidate");
  expect(() => verifyMainPushCheckout("candidate", "candidate", " M src/app/App.tsx\0")).toThrow("clean checkout");
  expect(() => verifyMainPushCheckout("candidate", "candidate", "?? src/new-content/\0")).toThrow("clean checkout");
});

test("selects owned surfaces and their colocated unit edits while retaining shared fallbacks", () => {
  const files = ["src/app/components/ShareFormatSelect.tsx", "src/app/components/ShareFormatSelect.test.tsx"];
  const match = pullRequestFilters(files, () => true);
  expect(match.some((pattern) => pattern.test("e2e/modal-safe-sizing.spec.ts"))).toBe(true);
  expect(match.some((pattern) => pattern.test("e2e/offline-core.spec.ts"))).toBe(true);
  expect(pullRequestFilters([...files, "src/app/App.tsx"], () => true)).toEqual([]);
  expect(pullRequestFilters(["src/app/App.test.tsx"], () => false)).toEqual([]);
  expect(affectedBrowserSelection(["src/app/components/ReminderPicker.tsx"]).features).toEqual([
    "reminders",
    "settings",
  ]);
});

test("private vocabulary history and artwork retain the Progress browser regressions", () => {
  for (const file of [
    "src/app/components/QuranWordMilestones.tsx",
    "src/app/learning/quranWordMilestones.ts",
    "src/app/learning/quranWordReviewStore.ts",
    "src/app/learning/quranWordQuizStore.ts",
    "src/app/learning/quranWordReviewSchedule.ts",
    "src/assets/vocabulary-pen.webp",
  ]) {
    const selection = affectedBrowserSelection([file]);
    expect(selection.features).toContain("progress");
    expect(selects(selection, "e2e/progress-vnext.spec.ts")).toBe(true);
  }
});

test("parallel phases select their feature suites through explicit source ownership", () => {
  for (const [file, expected] of [
    ["src/app/achievements/achievementSelectors.ts", ["progress", "quran"]],
    ["src/app/notificationCopy.ts", ["reminders", "settings"]],
    ["src/app/content/notificationShortBenefits.ts", ["reminders", "settings"]],
    ["src/app/i18n/prayerNotifications.ts", ["reminders", "settings"]],
    ["src/app/notificationEvidenceRoute.ts", ["reminders", "settings"]],
    ["src/app/components/DailyLearningSection.tsx", ["learning"]],
    ["src/app/components/daily-learning-c.css", ["learning"]],
    ["src/app/content/dailyLearning/hadithC.data.json", ["learning"]],
    ["src/app/i18n/dailyLearningC.ts", ["learning"]],
    ["src/app/components/reader-quiet-mobile-controls.css", ["quran", "reader"]],
  ]) {
    const selection = affectedBrowserSelection([file]);
    expect(selection.features, file).toEqual(expected);
    expect(selection.shared, file).toEqual([]);
  }
});
