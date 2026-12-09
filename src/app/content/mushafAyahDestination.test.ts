import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadMushafPage } from "./qcfMushaf";
import { resolveMushafAyahPage } from "./mushafAyahDestination";

vi.mock("./qcfMushaf", () => ({ loadMushafPage: vi.fn() }));
beforeEach(() => {
  vi.mocked(loadMushafPage)
    .mockReset()
    .mockImplementation(async (page) => JSON.parse(readFileSync(`public/data/mushaf/${page}.json`, "utf8")));
});
describe("canonical ayah destinations", () => {
  it("does not require unrelated surahs' pages for an offline lookup", async () => {
    vi.mocked(loadMushafPage).mockImplementation(async (page) => {
      if (page < 293 || page > 305) throw new Error("Unrelated page not saved");
      return JSON.parse(readFileSync(`public/data/mushaf/${page}.json`, "utf8"));
    });
    expect(await resolveMushafAyahPage(18, 1, new AbortController().signal)).toBe(293);
  });
  it.each([
    [1, 1, 1],
    [2, 255, 42],
    [18, 1, 293],
    [36, 1, 440],
    [67, 1, 562],
    [114, 6, 604],
  ])("locates %s:%s in existing page data", async (surah, ayah, page) => {
    expect(await resolveMushafAyahPage(surah!, ayah!, new AbortController().signal)).toBe(page);
    expect(vi.mocked(loadMushafPage).mock.calls.length).toBeLessThanOrEqual(10);
  });
  it("rejects invalid references before reading pages and respects cancellation/offline errors", async () => {
    const signal = new AbortController().signal;
    await expect(resolveMushafAyahPage(115, 1, signal)).rejects.toThrow();
    await expect(resolveMushafAyahPage(1, 8, signal)).rejects.toThrow();
    expect(loadMushafPage).not.toHaveBeenCalled();
    const cancelled = new AbortController();
    cancelled.abort();
    await expect(resolveMushafAyahPage(2, 1, cancelled.signal)).rejects.toThrow();
    vi.mocked(loadMushafPage).mockRejectedValueOnce(new Error("offline"));
    await expect(resolveMushafAyahPage(2, 1, signal)).rejects.toThrow("offline");
  });
});
