import { defineConfig, devices } from "@playwright/test";
import { browserTestPort } from "./scripts/browser-test-port.mjs";

/**
 * Specs whose assertions depend on the device the project supplies — adaptive
 * navigation tiers, viewport-driven layout, and the axe sweeps that must run at
 * more than one width. Reader microinteractions and sharing set their own
 * responsive viewports inside the relevant tests, so repeating their entire
 * files on mobile/tablet Chromium adds the same checks again.
 *
 * Set `E2E_FULL_MATRIX=1` to put every spec back on all Chromium device
 * profiles for a deeper responsive sweep. Firefox/WebKit remain tagged smoke.
 */
const DEVICE_MATRIX_SPECS = [
  "accessibility.spec.ts",
  "accessibility-new-surfaces.spec.ts",
  "khatmah-reader.spec.ts",
  "narrow-layout.spec.ts",
  "navigation.spec.ts",
  "overlay-geometry.spec.ts",
  "progress-responsive.spec.ts",
  "responsive.spec.ts",
];

const fullMatrix = process.env.E2E_FULL_MATRIX === "1";
const deviceMatrix = fullMatrix ? undefined : DEVICE_MATRIX_SPECS.map((spec) => `**/${spec}`);
const externalBaseUrl = process.env.E2E_BASE_URL;
const previewUrl = `http://127.0.0.1:${browserTestPort()}`;

export default defineConfig({
  testDir: "./e2e",
  testIgnore: ["**/.*", "**/*-temp.spec.ts", "**/evidence-capture.spec.ts", "**/baseline-capture.spec.ts"],
  fullyParallel: true,
  outputDir: process.env.E2E_OUTPUT_DIR ?? "test-results",
  /**
   * Three in CI, two locally on developer machines.
   *
   * Running 2 workers locally provides a 2x speedup while avoiding socket
   * contention on Windows, and CI comfortably runs 3 workers.
   */
  // Resource-constrained release environments can opt into serial browser
  // execution without changing the assertion inventory or browser projects.
  workers: Number(process.env.E2E_WORKERS) > 0 ? Number(process.env.E2E_WORKERS) : process.env.CI ? 3 : 2,
  // Local failures need diagnosis, not a second attempt that masks a flake.
  retries: process.env.CI ? 2 : 0,
  reporter: [
    [process.env.CI ? "github" : "list"],
    ["json", { outputFile: process.env.E2E_REPORT_PATH ?? "output/e2e-results.json" }],
  ],
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: externalBaseUrl ?? previewUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    contextOptions: { reducedMotion: "reduce" },
    timezoneId: "Africa/Cairo",
  },
  timeout: 90_000,
  /**
   * Playwright's default assertion timeout is 5s, which is generous on an idle
   * machine and too tight inside the pre-push gate, where the suite starts the
   * moment `pnpm check` releases the cores. Two ordinary Library assertions blew
   * it there while taking 12.9s and 17.5s; the same two pass in 3.7s in
   * isolation. Waiting longer weakens nothing — an element that never arrives
   * still fails, four times sooner than the per-test timeout would catch it.
   */
  expect: { timeout: 15_000 },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"], channel: "chromium" } },
    { name: "mobile-chromium", testMatch: deviceMatrix, use: { ...devices["Pixel 7"], channel: "chromium" } },
    {
      name: "tablet-chromium",
      testMatch: deviceMatrix,
      use: { ...devices["iPad Pro 11"], browserName: "chromium", channel: "chromium" },
    },
    {
      name: "desktop-firefox-smoke",
      grep: /@cross-browser/,
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "mobile-webkit-smoke",
      // Concurrent WebKit rendering/axe sweeps contend heavily on Windows.
      // Keep the full engine coverage while bounding this project separately.
      workers: process.platform === "win32" ? 1 : undefined,
      grep: /@cross-browser/,
      use: { ...devices["iPhone 14"] },
    },
  ],
  webServer: externalBaseUrl
    ? undefined
    : {
        command: "pnpm test:e2e:serve",
        url: previewUrl,
        // Deliberately never reused. Reuse looked like a free win — the build is
        // only ~13 s — but a leftover preview from an interrupted run serves
        // whatever `.playwright-dist` happened to contain, and a half-written
        // directory with no `sw.js` fails the offline spec while looking like a
        // code regression. Always build what you are about to test.
        reuseExistingServer: false,
        timeout: 600_000,
      },
});
