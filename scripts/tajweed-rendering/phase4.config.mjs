import base from "./playwright.config.mjs";
import path from "node:path";
export default {
  ...base,
  testMatch: ["phase4.browser.mjs", "palette-static.browser.mjs"],
  outputDir: path.resolve("output/playwright/tajweed-phase4"),
  reporter: [["list"], ["json", { outputFile: path.resolve("output/tajweed-phase4/browser.json") }]],
};
