import { afterEach, expect, it, vi } from "vitest";
import { fullPageTajweedAvailable } from "./tajweedPageAvailability";

afterEach(() => vi.unstubAllGlobals());

it("keeps an unprovisioned ordinary release off and requires explicit activation", () => {
  expect(fullPageTajweedAvailable()).toBe(false);
  vi.stubGlobal("__TAJWEED_PAGES_ENABLED__", false);
  expect(fullPageTajweedAvailable()).toBe(false);
  vi.stubGlobal("__TAJWEED_PAGES_ENABLED__", true);
  expect(fullPageTajweedAvailable()).toBe(true);
});
