import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { FEATURE_SPECS, featureBrowserArguments } from "./run-feature-browser-tests.mjs";

test("includes the new release regressions in their owning feature selections", () => {
  const cases = {
    learning: ["books-audio-responsive.spec.ts"],
    audio: ["additional-timing-follow.spec.ts", "books-audio-responsive.spec.ts", "quran-inline-player.spec.ts"],
    reader: ["quiet-reading-toolbar.spec.ts"],
    quran: ["header-zoom-settings.spec.ts", "word-meaning-source-review.spec.ts"],
    controls: ["android-safe-areas.spec.ts", "modal-safe-sizing.spec.ts"],
    sharing: ["home-app-sharing.spec.ts", "image-first-sharing.spec.ts", "mobile-sharing-filters.spec.ts"],
  };
  for (const [feature, files] of Object.entries(cases)) {
    const patterns = featureBrowserArguments(feature)
      .slice(1)
      .map((pattern) => new RegExp(pattern));
    for (const file of files) expect(patterns.some((pattern) => pattern.test(`e2e/${file}`))).toBe(true);
  }
});

test("learning owns the entire book, curriculum, source and artwork regression families", () => {
  const patterns = featureBrowserArguments("learning")
    .slice(1)
    .map((pattern) => new RegExp(pattern));
  for (const file of [
    "book-paged-view.spec.ts",
    "book-source-notes.spec.ts",
    "books-worship-recommendations.spec.ts",
    "overlay-book-options.spec.ts",
    "reader-artwork-curation.spec.ts",
    "umrah-full-reader.spec.ts",
    "wird-source-continuation.spec.ts",
    "worship-native-maps.spec.ts",
    "worship-instruction-first.spec.ts",
  ])
    expect(patterns.some((pattern) => pattern.test(`e2e/${file}`))).toBe(true);
});

test("Quran and offline selections cover the independent Tafsir and Tajweed services", () => {
  for (const feature of ["quran", "offline"]) {
    const patterns = featureBrowserArguments(feature)
      .slice(1)
      .map((pattern) => new RegExp(pattern));
    for (const file of [
      "tafsir-offline.spec.ts",
      "tafsir-storage.spec.ts",
      "tajweed-page-storage.spec.ts",
      "tajweed-study-recovery.spec.ts",
    ])
      expect(patterns.some((pattern) => pattern.test(`e2e/${file}`))).toBe(true);
  }
});

test("selects the separate-release location and Home learning regressions with their owning features", () => {
  for (const feature of ["home", "controls", "settings"]) {
    const patterns = featureBrowserArguments(feature)
      .slice(1)
      .map((pattern) => new RegExp(pattern));
    expect(patterns.some((pattern) => pattern.test("e2e/next-release-location-dialogs.spec.ts"))).toBe(true);
  }
  for (const feature of ["home", "learning"]) {
    const patterns = featureBrowserArguments(feature)
      .slice(1)
      .map((pattern) => new RegExp(pattern));
    expect(patterns.some((pattern) => pattern.test("e2e/home-learning-entry.spec.ts"))).toBe(true);
  }
});

test("shared configuration pills are covered by each owning screen feature", () => {
  for (const feature of ["quran", "progress", "controls", "settings"]) {
    const patterns = featureBrowserArguments(feature)
      .slice(1)
      .map((pattern) => new RegExp(pattern));
    expect(patterns.some((pattern) => pattern.test("e2e/button-family-consistency.spec.ts"))).toBe(true);
  }
});

test("includes final-touch download/chart/control coverage in each affected feature selection", () => {
  for (const feature of ["quran", "audio", "progress", "controls", "settings"]) {
    const filters = featureBrowserArguments(feature)
      .slice(1)
      .map((pattern) => new RegExp(pattern));
    expect(filters.some((pattern) => pattern.test("e2e/final-touch-quality.spec.ts"))).toBe(true);
  }
});

test("maps every non-ignored e2e spec to at least one owning feature", () => {
  const ignored = new Set(["evidence-capture.spec.ts", "baseline-capture.spec.ts"]);
  const specs = readdirSync("e2e")
    .filter(
      (file) =>
        file.endsWith(".spec.ts") && !ignored.has(file) && !file.endsWith("-temp.spec.ts") && !file.startsWith("."),
    )
    .sort();
  const patterns = Object.values(FEATURE_SPECS)
    .flat()
    .map((spec) => new RegExp(`^${spec.replaceAll(".", "\\.").replaceAll("*", ".*")}$`));
  const orphaned = specs.filter((file) => !patterns.some((pattern) => pattern.test(file)));
  expect(orphaned).toEqual([]);
});

test("selects persistence regressions and forwards engine or test filters without shell interpolation", () => {
  const args = featureBrowserArguments("persistence", ["--project=desktop-firefox-smoke", "--grep", "reload"]);
  expect(args[0]).toBe("test");
  expect(args.slice(-3)).toEqual(["--project=desktop-firefox-smoke", "--grep", "reload"]);
  for (const spec of ["audio-integrity\\.spec\\.ts", "reading-reliability\\.spec\\.ts", "offline-core\\.spec\\.ts"]) {
    expect(args).toContain(`e2e/${spec}`);
  }
});
test("maps feature patterns to Playwright file regular expressions", () => {
  const filters = featureBrowserArguments("quran")
    .slice(1)
    .map((pattern) => new RegExp(pattern));
  expect(filters.some((pattern) => pattern.test("e2e/quran-translation.spec.ts"))).toBe(true);
  expect(filters.some((pattern) => pattern.test("e2e/mushaf-fallback.spec.ts"))).toBe(true);
  expect(filters.some((pattern) => pattern.test("e2e/settings-experience.spec.ts"))).toBe(false);
});
test("fails on missing, unknown or prototype names instead of silently selecting an empty suite", () => {
  for (const feature of [undefined, "unknown", "toString", "__proto__"]) {
    expect(() => featureBrowserArguments(feature)).toThrow("Choose a feature");
  }
});

test("focused sharing includes both image exports and offline ayah recovery", () => {
  const filters = featureBrowserArguments("sharing")
    .slice(1)
    .map((pattern) => new RegExp(pattern));
  for (const filename of ["ayah-image-sharing.spec.ts", "ayah-sharing-offline.spec.ts", "sharing-refinement.spec.ts"]) {
    expect(filters.some((pattern) => pattern.test(`e2e/${filename}`))).toBe(true);
  }
  expect(filters.some((pattern) => pattern.test("e2e/settings-experience.spec.ts"))).toBe(false);
});

test("focused Progress includes trends, responsive layouts, recordings and heading reflow", () => {
  const filters = featureBrowserArguments("progress")
    .slice(1)
    .map((pattern) => new RegExp(pattern));
  for (const filename of [
    "progress-trends.spec.ts",
    "progress-responsive.spec.ts",
    "shared-card-finish.spec.ts",
    "quiet-garden.spec.ts",
    "settings-progress-clarity.spec.ts",
    "manual-checklist.spec.ts",
  ])
    expect(filters.some((pattern) => pattern.test(`e2e/${filename}`))).toBe(true);
  expect(filters.some((pattern) => pattern.test("e2e/audio-integrity.spec.ts"))).toBe(false);
});

test("focused controls includes shared geometry and keyboard behavior without the entire reader suite", () => {
  const filters = featureBrowserArguments("controls")
    .slice(1)
    .map((pattern) => new RegExp(pattern));
  for (const filename of [
    "navigation-motion.spec.ts",
    "progress-compact-panels.spec.ts",
    "responsive.spec.ts",
    "shared-card-finish.spec.ts",
    "narrow-layout.spec.ts",
    "overlay-geometry.spec.ts",
    "settings-experience.spec.ts",
  ])
    expect(filters.some((pattern) => pattern.test(`e2e/${filename}`))).toBe(true);
  expect(filters.some((pattern) => pattern.test("e2e/reader-microinteractions.spec.ts"))).toBe(false);
});

test("audio and Quran focus groups both retain continuous listening and paired meaning regressions", () => {
  for (const feature of ["audio", "quran"]) {
    const filters = featureBrowserArguments(feature)
      .slice(1)
      .map((pattern) => new RegExp(pattern));
    for (const filename of ["audio-surah-stream.spec.ts", "quran-listening.spec.ts", "quran-translation.spec.ts"])
      expect(filters.some((pattern) => pattern.test(`e2e/${filename}`))).toBe(true);
  }
});

test("Home and reminders focus groups include the current behavior and controls retain new shared recipes", () => {
  for (const [feature, filenames] of Object.entries({
    home: [
      "home-prayer-motion.spec.ts",
      "home-time-actions.spec.ts",
      "motion-control-polish.spec.ts",
      "compact-icon-feedback.spec.ts",
      "todays-path.spec.ts",
      "reminder-responsive.spec.ts",
    ],
    reminders: [
      "first-use-calm-controls.spec.ts",
      "reminder-responsive.spec.ts",
      "contextual-reminder-plan.spec.ts",
      "pwa-update-flow.spec.ts",
    ],
    controls: ["first-use-calm-controls.spec.ts", "compact-icon-feedback.spec.ts"],
  })) {
    const patterns = featureBrowserArguments(feature)
      .slice(1)
      .map((pattern) => new RegExp(pattern));
    for (const filename of filenames) expect(patterns.some((pattern) => pattern.test(`e2e/${filename}`))).toBe(true);
    expect(patterns.some((pattern) => pattern.test("e2e/audio-integrity.spec.ts"))).toBe(false);
  }
});

test("reminder selection includes readiness and data-safety recovery", () => {
  const filters = featureBrowserArguments("reminders")
    .slice(1)
    .map((pattern) => new RegExp(pattern));
  expect(filters.some((pattern) => pattern.test("e2e/settings-readiness-surfaces.spec.ts"))).toBe(true);
});

test("Settings hover and existing focus contracts stay together in owning feature selections", () => {
  for (const feature of ["controls", "settings"]) {
    const patterns = featureBrowserArguments(feature)
      .slice(1)
      .map((pattern) => new RegExp(pattern));
    for (const spec of ["settings-row-hover.spec.ts", "focus-highlight-surfaces.spec.ts"])
      expect(patterns.some((pattern) => pattern.test(`e2e/${spec}`))).toBe(true);
  }
});
