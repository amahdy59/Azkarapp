import os from "node:os";
import path from "node:path";
import { defineConfig } from "vitest/config";

const cpuCount = os.cpus().length || 4;

import { ISOLATED_SUITES } from "./src/test/isolatedSuites";

const APP_SUITES = ["src/**/*.test.{ts,tsx}"];

const nativeAliases = {
  "@azkar/native-services": path.resolve("src/app/hooks/useNativeServices.ts"),
  "@azkar/audio-store": path.resolve("src/app/native/audioStore.ts"),
  "@azkar/native-audio": path.resolve("src/app/native/NativeAudioProvider.tsx"),
  "@azkar/native-counter": path.resolve("src/app/hooks/useNativeCounter.ts"),
  "@azkar/native-system-bars": path.resolve("src/app/native/systemBars.ts"),
  "@azkar/native-mushaf-download": path.resolve("src/app/content/nativeMushafDownload.ts"),
  "@azkar/native-reminders": path.resolve("src/app/hooks/nativeReminderScheduling.ts"),
};

/**
 * Application suites reuse a module registry unless mocks or first-use caches
 * require isolation. Tooling runs separately in Node without React/jsdom setup.
 */
const shared = {
  /**
   * 15s is ample for any single test here in isolation — the whole suite runs
   * in about 31s. The headroom is for `pnpm check`, where the suite shares the
   * machine with the production build and the type-checker: measured under that
   * contention the suite takes ~87s rather than 31s, and one ordinary
   * CategoryScreen render once crossed 15s and failed the gate for no reason of
   * its own.
   */
  testTimeout: 45000,
  environment: "jsdom" as const,
  pool: "forks" as const,
  /**
   * Leave the machine some room. `pnpm check` runs the suite alongside the
   * build and the type-checker; an unbounded pool took every core, and the
   * resulting contention stretched an ordinary test past its 15-second timeout.
   */
  maxWorkers: Math.min(4, Math.max(2, Math.floor(cpuCount / 4))),
  setupFiles: ["./src/test/setup.ts"],
};

export default defineConfig({
  resolve: { alias: nativeAliases },
  test: {
    projects: [
      {
        resolve: { alias: nativeAliases },
        test: { ...shared, name: "shared-registry", include: APP_SUITES, exclude: ISOLATED_SUITES, isolate: false },
      },
      {
        resolve: { alias: nativeAliases },
        test: { ...shared, name: "isolated", include: ISOLATED_SUITES, isolate: true },
      },
      {
        test: {
          name: "tooling",
          include: ["scripts/**/*.test.mjs"],
          environment: "node",
          pool: shared.pool,
          maxWorkers: shared.maxWorkers,
          testTimeout: shared.testTimeout,
          isolate: true,
        },
      },
    ],
    coverage: {
      provider: "v8",
      clean: false,
      cleanOnRerun: false,
      reporter: ["text", "html", "json-summary"],
      thresholds: {
        "src/app/{state,progress,theme}.ts": {
          statements: 80,
          branches: 80,
          functions: 90,
          lines: 80,
          perFile: true,
        },
        "src/app/gardenViews.ts": { 100: true },
        "src/app/content/prayerCalculation.ts": {
          statements: 60,
          branches: 45,
          functions: 60,
          lines: 70,
        },
        "src/lib/auth.ts": {
          // Deterministic boundary tests cover hydration, owner scoping,
          // keyset pagination, missing-table recovery and write failures.
          // Live provider/RLS acceptance remains a separate release check.
          statements: 65,
          branches: 70,
          functions: 55,
          lines: 70,
        },
      },
    },
  },
});
