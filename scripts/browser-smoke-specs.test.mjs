import { expect, test } from "vitest";
import { verifyEngineSmoke } from "./browser-smoke-specs.mjs";

function inventory({ primary = ["a", "b", "c"], firefox = ["a", "b"], webkit = ["a", "b"], tablet = ["a"] } = {}) {
  return {
    suites: [
      {
        specs: Object.entries({
          "desktop-chromium": primary,
          "desktop-firefox-smoke": firefox,
          "mobile-webkit-smoke": webkit,
          "mobile-chromium": ["a"],
          "tablet-chromium": tablet,
        }).flatMap(([projectName, titles]) =>
          titles.map((title) => ({
            file: "reading.spec.ts",
            line: title.charCodeAt(0),
            column: 1,
            title,
            tests: [{ projectName }],
          })),
        ),
      },
    ],
  };
}
const bounds = { minimum: 2, maximum: 3 };
test("counts parameterized describe cases separately even when their declaration and title match", () => {
  const first = inventory().suites[0];
  const report = {
    suites: [
      { title: "Arabic", suites: [first] },
      { title: "English", suites: [first] },
    ],
  };
  expect(verifyEngineSmoke(report, { minimum: 4, maximum: 4 })["desktop-firefox-smoke"]).toBe(4);
});
test("accepts matching bounded smoke contracts within the complete primary inventory", () => {
  expect(verifyEngineSmoke(inventory(), bounds)["desktop-chromium"]).toBe(3);
});
test("rejects missing responsive projects and smoke assertions omitted from primary coverage", () => {
  expect(() => verifyEngineSmoke(inventory({ tablet: [] }), bounds)).toThrow("tablet-chromium");
  expect(() => verifyEngineSmoke(inventory({ primary: ["a", "c"] }), bounds)).toThrow("absent from desktop Chromium");
});
test("rejects silently diverging engines and growth beyond the reviewed smoke scope", () => {
  expect(() => verifyEngineSmoke(inventory({ webkit: ["b", "c"] }), bounds)).toThrow("same engine risk");
  expect(() => verifyEngineSmoke(inventory({ firefox: ["a"] }), bounds)).toThrow("review the");
  expect(() => verifyEngineSmoke(inventory(), { minimum: 1, maximum: 1 })).toThrow("review the");
});
