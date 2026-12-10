// Owner-approved engine risk coverage. Full functional depth remains in Chromium.
export const ENGINE_SMOKE_GROUPS = {
  shell: ["navigation", "adaptive-navigation", "android-safe-areas", "responsive"],
  overlays: ["dropdown-protection", "overlay-consistency"],
  scripture: [
    "mushaf-keyboard-navigation",
    "mushaf-fallback",
    "mushaf-page-navigation",
    "mushaf-magnification",
    "mushaf-phone-index",
    "mushaf-compact-header",
    "mushaf-study-header-reflow",
    "mushaf-selection-gestures",
    "mushaf-selection-sharing",
  ],
  media: [
    "quran-listening",
    "quran-viewport-refinement",
    "audio",
    "audio-quran-reciters",
    "audio-download-recovery",
    "audio-integrity",
  ],
  offline: ["tafsir-offline", "tajweed-page-storage", "offline-downloads", "reading-reliability"],
  canvas: ["sharing-refinement", "sharing-full-bleed", "ayah-image-sharing", "sharing-footer-identity"],
  reading: ["book-paged-view", "book-reader-experience", "umrah-full-reader", "worship-learning"],
  prayer: ["home-prayer-motion", "prayer-seconds", "prayer-scroll-padding"],
};

export const ENGINE_SMOKE_SPECS = Object.values(ENGINE_SMOKE_GROUPS)
  .flat()
  .map((name) => `**/${name}.spec.ts`);

/** Every engine smoke assertion must also run in the complete primary project. */
export function verifyEngineSmoke(report, { minimum = 150, maximum = 250 } = {}) {
  const cases = new Map();
  function visit(suites, parents = []) {
    for (const suite of suites ?? []) {
      const ancestry = [...parents, suite.title ?? ""];
      for (const spec of suite.specs ?? []) {
        for (const test of spec.tests ?? []) {
          const entries = cases.get(test.projectName) ?? new Set();
          entries.add(JSON.stringify([ancestry, spec.file ?? suite.file, spec.line, spec.column, spec.title]));
          cases.set(test.projectName, entries);
        }
      }
      visit(suite.suites, ancestry);
    }
  }
  visit(report.suites);
  for (const project of [
    "desktop-chromium",
    "mobile-chromium",
    "tablet-chromium",
    "desktop-firefox-smoke",
    "mobile-webkit-smoke",
  ])
    if (!cases.get(project)?.size) throw new Error(`Missing required browser project: ${project}.`);
  const primary = cases.get("desktop-chromium");
  const firefox = cases.get("desktop-firefox-smoke");
  const webkit = cases.get("mobile-webkit-smoke");
  for (const [name, smoke] of [
    ["Firefox", firefox],
    ["WebKit", webkit],
  ]) {
    if (smoke.size < minimum || smoke.size > maximum)
      throw new Error(`${name} engine smoke has ${smoke.size} cases; review the ${minimum}–${maximum} risk scope.`);
    for (const identity of smoke)
      if (!primary.has(identity))
        throw new Error(`${name} smoke assertion is absent from desktop Chromium: ${identity}.`);
  }
  if (firefox.size !== webkit.size || [...firefox].some((identity) => !webkit.has(identity)))
    throw new Error("Firefox and WebKit must execute the same engine risk contracts.");
  return Object.fromEntries([...cases].map(([project, entries]) => [project, entries.size]));
}
