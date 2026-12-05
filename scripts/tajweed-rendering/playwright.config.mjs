import path from "node:path";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: ".",
  testMatch: "browser.spec.mjs",
  fullyParallel: true,
  workers: 2,
  retries: 0,
  timeout: 90000,
  expect: { timeout: 10000 },
  outputDir: "../../output/playwright/tajweed-rendering-3/results",
  reporter: [["list"], ["json", { outputFile: path.resolve("output/tajweed-rendering-3/browser-final.json") }]],
  use: {
    baseURL: "http://127.0.0.1:4317",
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 1050 },
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command: "node scripts/tajweed-rendering/server.mjs",
    cwd: path.resolve(import.meta.dirname, "../.."),
    url: "http://127.0.0.1:4317",
    reuseExistingServer: true,
    timeout: 15000,
  },
});
