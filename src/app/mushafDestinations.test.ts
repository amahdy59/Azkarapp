import { describe, expect, it } from "vitest";
import { DEFAULT_MUSHAF_SHORTCUTS, MUSHAF_PAGE_POSITIONS, normalizeMushafShortcuts } from "./mushafDestinations";
import { mergeAppStates, normalizeAppState, saveAppState, loadAppState, clearPrivateAppData } from "./state";
import { reconcileLocalSnapshot } from "./localSnapshotMerge";

describe("Mushaf destination preferences", () => {
  it("keeps defaults only for absent/invalid legacy lists and preserves intentional empty choices", () => {
    expect(normalizeMushafShortcuts(undefined)).toEqual(DEFAULT_MUSHAF_SHORTCUTS);
    expect(normalizeAppState({}).mushafQuickShortcuts).toEqual(DEFAULT_MUSHAF_SHORTCUTS);
    expect(normalizeAppState({ mushafQuickShortcuts: [] }).mushafQuickShortcuts).toEqual([]);
    expect(
      normalizeMushafShortcuts([
        "surah:2",
        "juz:30",
        "surah:2",
        "surah:0",
        "surah:115",
        "juz:31",
        "surah:02",
        "surah:1.5",
        3,
        null,
      ]),
    ).toEqual(["surah:2", "juz:30"]);
    expect(normalizeMushafShortcuts(Array.from({ length: 10 }, (_, i) => `surah:${i + 1}`))).toHaveLength(6);
  });
  it("preserves saved order/removal through reload and incoming preferences without restoring defaults", () => {
    const base = normalizeAppState({ mushafQuickShortcuts: ["surah:2", "surah:1"] });
    saveAppState(base);
    expect(loadAppState().mushafQuickShortcuts).toEqual(["surah:2", "surah:1"]);
    expect(mergeAppStates(base, { mushafQuickShortcuts: [] }).mushafQuickShortcuts).toEqual([]);
    expect(mergeAppStates(base, { mushafQuickShortcuts: ["juz:30", "surah:114"] }).mushafQuickShortcuts).toEqual([
      "juz:30",
      "surah:114",
    ]);
    expect(mergeAppStates(base, {}).mushafQuickShortcuts).toEqual(["surah:2", "surah:1"]);
    expect(mergeAppStates(base, { mushafQuickShortcuts: "corrupt" } as never).mushafQuickShortcuts).toEqual([
      "surah:2",
      "surah:1",
    ]);
    const changed = { ...base, mushafQuickShortcuts: ["surah:1"] };
    expect(reconcileLocalSnapshot(base, changed, { ...base, khatmahPage: 42 })).toMatchObject({
      mushafQuickShortcuts: ["surah:1"],
      khatmahPage: 42,
    });
    expect(
      reconcileLocalSnapshot(
        base,
        { ...base, mushafQuickShortcuts: ["surah:1", "surah:2"] },
        { ...base, khatmahPage: 42 },
      ),
    ).toMatchObject({ mushafQuickShortcuts: ["surah:1", "surah:2"], khatmahPage: 42 });
    expect(clearPrivateAppData(changed).mushafQuickShortcuts).toEqual(DEFAULT_MUSHAF_SHORTCUTS);
  });
  it("uses nine monotonic page landmarks with exact edition endpoints", () => {
    expect(MUSHAF_PAGE_POSITIONS.map((p) => p.page)).toEqual([1, 76, 152, 227, 303, 378, 453, 529, 604]);
    expect(MUSHAF_PAGE_POSITIONS.map((p) => p.percent)).toEqual([0, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100]);
  });
});
