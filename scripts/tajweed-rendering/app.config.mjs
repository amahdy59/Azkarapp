import { defineConfig } from "@playwright/test";
import path from "node:path";
export default defineConfig({
  testDir: ".",
  testMatch: "app-source.browser.mjs",
  workers: 2,
  retries: 0,
  timeout: 90000,
  expect: { timeout: 15000 },
  outputDir: path.resolve("output/playwright/tajweed-source-app"),
  reporter: [["list"], ["json", { outputFile: path.resolve("output/tajweed-phase4/app-source-browser.json") }]],
  use: {
    baseURL: "http://127.0.0.1:4318",
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 1000 },
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command: "node scripts/tajweed-rendering/serve-app.mjs",
    cwd: path.resolve(import.meta.dirname, "../.."),
    url: "http://127.0.0.1:4318",
    reuseExistingServer: false,
    timeout: 240000,
    env: { VITE_CLOUDFLARE_API_URL: "http://127.0.0.1:4318/__local-evidence-api" },
  },
});
