import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";

// Explicit feature selection is a development aid, never a release gate or
// an inferred guarantee that unrelated features cannot be affected.
export const FEATURE_SPECS = {
  learning: [
    "daily-learning-*.spec.ts",
    "book-*.spec.ts",
    "books-*.spec.ts",
    "overlay-book-options.spec.ts",
    "reader-artwork*.spec.ts",
    "umrah-*.spec.ts",
    "wird-*.spec.ts",
    "worship-*.spec.ts",

    "worship-learning.spec.ts",
    "home-learning-entry.spec.ts",
    "daily-learning-*.spec.ts",
    "learning-library.spec.ts",
    "nawawi-review.spec.ts",
    "learning-production.spec.ts",
    "navigation.spec.ts",
    "offline-core.spec.ts",
  ],
  home: [
    "next-release-location-dialogs.spec.ts",
    "adaptive-navigation.spec.ts",
    "after-prayer-arrangement.spec.ts",
    "compact-practice.spec.ts",
    "compact-prayer.spec.ts",
    "compact-prayer-status.spec.ts",
    "home-*.spec.ts",
    "motion-control-polish.spec.ts",
    "card-hover-feedback.spec.ts",
    "motion-stress-qa.spec.ts",
    "compact-icon-feedback.spec.ts",
    "todays-path.spec.ts",
    "prayer-*.spec.ts",
    "qibla-clarity.spec.ts",
    "qibla-full-refinements.spec.ts",
    "relevant-now.spec.ts",
    "reminder-responsive.spec.ts",
    "contextual-reminder-plan.spec.ts",
    "seamless-home-material.spec.ts",
    "sticky-prayer-cards.spec.ts",
  ],
  reminders: [
    "settings-readiness-surfaces.spec.ts",
    "first-use-calm-controls.spec.ts",
    "notification-*.spec.ts",
    "reminder-reliability.spec.ts",
    "reminder-responsive.spec.ts",
    "contextual-reminder-plan.spec.ts",
    "pwa-update-flow.spec.ts",
  ],
  reader: [
    "reader-*.spec.ts",
    "compact-reading-headers.spec.ts",
    "completion-*.spec.ts",
    "counter-*.spec.ts",
    "devotional-footer.spec.ts",
    "dhikr-evidence-alignment.spec.ts",
    "glass-reader-polish.spec.ts",
    "masbaha-*.spec.ts",
    "practical-devotional-access.spec.ts",
    "quiet-reading-toolbar.spec.ts",
    "reading-*.spec.ts",
    "session-completion.spec.ts",
    "standalone-counter-footer.spec.ts",
  ],
  quran: [
    "dropdown-reading-theme.spec.ts",
    "word-meaning-source-review.spec.ts",
    "word-meanings.spec.ts",
    "header-zoom-settings.spec.ts",
    "button-family-consistency.spec.ts",
    "adaptive-navigation.spec.ts",
    "compact-practice.spec.ts",
    "reader-alignment.spec.ts",
    "paper-grain.spec.ts",
    "final-touch-quality.spec.ts",
    "quran-*.spec.ts",
    "tafsir*.spec.ts",
    "tajweed*.spec.ts",
    "mushaf-*.spec.ts",
    "overlay-mushaf-refinement.spec.ts",
    "reliance-mushaf.spec.ts",
    "khatmah-reader.spec.ts",
    "reader-mushaf-lettering.spec.ts",
    "surah-artwork.spec.ts",
    "audio-surah-stream.spec.ts",
  ],
  audio: [
    "additional-timing-follow.spec.ts",
    "books-audio-responsive.spec.ts",
    "compact-practice.spec.ts",
    "final-touch-quality.spec.ts",
    "audio*.spec.ts",
    "quran-inline-player.spec.ts",
    "quran-listening.spec.ts",
    "quran-translation.spec.ts",
    "player-containment-benefits.spec.ts",
  ],
  progress: [
    "button-family-consistency.spec.ts",
    "adaptive-navigation.spec.ts",
    "compact-practice.spec.ts",
    "final-touch-quality.spec.ts",
    "progress-*.spec.ts",
    "shared-card-finish.spec.ts",
    "quiet-garden.spec.ts",
    "settings-progress-clarity.spec.ts",
    "manual-checklist.spec.ts",
  ],
  controls: [
    "category-photo-replacements.spec.ts",
    "ux-completion-*.spec.ts",
    "android-safe-areas.spec.ts",
    "modal-safe-sizing.spec.ts",
    "qibla-automatic-mobile.spec.ts",
    "next-release-location-dialogs.spec.ts",
    "masbaha-quiet.spec.ts",
    "masbaha-settings.spec.ts",
    "mushaf-balanced-reader.spec.ts",
    "focus-highlight-surfaces.spec.ts",
    "settings-row-hover.spec.ts",
    "button-family-consistency.spec.ts",
    "adaptive-navigation.spec.ts",
    "compact-practice.spec.ts",
    "reader-alignment.spec.ts",
    "enlarged-control-reflow.spec.ts",
    "reader-focus-intent.spec.ts",
    "owner-followup-controls.spec.ts",
    "focus-highlight-surfaces.spec.ts",
    "mushaf-sizing-feedback.spec.ts",
    "paper-grain.spec.ts",
    "final-touch-quality.spec.ts",
    "modal-card-feedback.spec.ts",
    "consolidated-reading.spec.ts",
    "navigation-motion.spec.ts",
    "progress-compact-panels.spec.ts",
    "shared-card-finish.spec.ts",
    "responsive.spec.ts",
    "narrow-layout.spec.ts",
    "overlay-geometry.spec.ts",
    "settings-experience.spec.ts",
    "compact-icon-feedback.spec.ts",
    "first-use-calm-controls.spec.ts",
    "accessibility*.spec.ts",
    "app-materials.spec.ts",
    "design-system-materials.spec.ts",
    "app-motion-audit*.spec.ts",
    "card-frost-reference.spec.ts",
    "chrome-material-parity.spec.ts",
    "control-*.spec.ts",
    "desktop-scroll-access.spec.ts",
    "dropdown-protection.spec.ts",
    "glass-refinement.spec.ts",
    "header-frost-fallback.spec.ts",
    "independent-appearance.spec.ts",
    "keyboard.spec.ts",
    "mobile-pinch-behavior.spec.ts",
    "ordinary-controls.spec.ts",
    "overlay-consistency.spec.ts",
    "page-layout-consistency.spec.ts",
    "pre-phase-nine.spec.ts",
    "product-images.spec.ts",
    "reduce-transparency.spec.ts",
    "seamless-page-headers.spec.ts",
    "seamless-system-bars.spec.ts",
    "search.spec.ts",
    "shared-interface-scene.spec.ts",
    "soft-paper-candidate.spec.ts",
    "visual-coherence.spec.ts",
  ],
  settings: [
    "next-release-location-dialogs.spec.ts",
    "button-family-consistency.spec.ts",
    "adaptive-navigation.spec.ts",
    "focus-highlight-surfaces.spec.ts",
    "final-touch-quality.spec.ts",
    "legal-pages.spec.ts",
    "release-history.spec.ts",
    "settings-*.spec.ts",
    "offline-downloads.spec.ts",
  ],
  sharing: [
    "home-app-sharing.spec.ts",
    "image-first-sharing.spec.ts",
    "mobile-sharing-filters.spec.ts",
    "modal-safe-sizing.spec.ts",
    "sharing-*.spec.ts",
    "ayah-*.spec.ts",
  ],
  offline: [
    "offline-*.spec.ts",
    "pwa-*.spec.ts",
    "reader-mushaf-lettering.spec.ts",
    "tafsir-offline.spec.ts",
    "tafsir-storage.spec.ts",
    "tajweed-page-storage.spec.ts",
    "tajweed-study-recovery.spec.ts",
  ],
  persistence: [
    "audio-integrity.spec.ts",
    "reading-reliability.spec.ts",
    "offline-core.spec.ts",
    "android-reliability.spec.ts",
    "app-review-reliability.spec.ts",
    "audit-remediation.spec.ts",
    "backend-isolation.spec.ts",
    "long-session-reliability.spec.ts",
    "review-reliability.spec.ts",
    "runtime-reliability.spec.ts",
    "scroll-performance.spec.ts",
    "security-headers.spec.ts",
    "startup-performance.spec.ts",
  ],
};

export function featureBrowserArguments(feature, extraArgs = []) {
  const specs = Object.hasOwn(FEATURE_SPECS, feature) && FEATURE_SPECS[feature];
  if (!specs) throw new Error(`Choose a feature: ${Object.keys(FEATURE_SPECS).join(", ")}.`);
  return ["test", ...specs.map((spec) => `e2e/${spec.replaceAll(".", "\\.").replaceAll("*", ".*")}`), ...extraArgs];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = featureBrowserArguments(process.argv[2], process.argv.slice(3));
    const cli = fileURLToPath(new URL("./run-browser-tests.mjs", import.meta.url));
    const child = spawn(process.execPath, [cli, ...args], { stdio: "inherit" });
    const interrupt = () => child.kill("SIGINT");
    const terminate = () => child.kill("SIGTERM");
    process.on("SIGINT", interrupt);
    process.on("SIGTERM", terminate);
    child.once("error", (error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
    child.once("exit", (code) => {
      process.off("SIGINT", interrupt);
      process.off("SIGTERM", terminate);
      process.exitCode = code ?? 1;
    });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
