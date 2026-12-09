import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearPrivateStoredAppData, clearStoredAppData } from "../state";
import {
  DEFAULT_LEARNING_READER_PREFERENCES,
  LEARNING_READER_PREFS_KEY,
  LEARNING_STATE_KEY,
  normalizeLearningReaderPreferences,
  normalizeLearningState,
  readLearningReaderPreferences,
  readLearningState,
  subscribeLearningReaderPreferences,
  subscribeLearningState,
  updateLearningReaderPreferences,
  updateLearningState,
} from "./learningState";

beforeEach(() => {
  localStorage.clear();
});

describe("device-local learning state", () => {
  it("retains lesson stages alongside all English source-book identities after consolidation", () => {
    const normalized = normalizeLearningState({
      "guide-wudu": {
        bookmarks: ["w00", "p-9"],
        position: { unitId: "w00", offset: 0.4 },
        audience: "child",
        contentLanguage: "en",
      },
      "guide-prayer": { bookmarks: ["p00"], position: { unitId: "p00", offset: 0.2 } },
      "al-mukhtar:en": { bookmarks: ["p-64"] },
      "al-wird-an-nabawi:en": { bookmarks: ["p-137"] },
      "dalil-al-mutamir-full:en": { bookmarks: ["p-138"] },
    });
    expect(normalized["guide-wudu"]).toEqual({
      bookmarks: ["w00"],
      position: { unitId: "w00", offset: 0.4 },
      audience: "child",
    });
    expect(normalized["guide-prayer"]?.position?.unitId).toBe("p00");
    expect(normalized["al-mukhtar:en"]?.bookmarks).toEqual(["p-64"]);
    expect(normalized["al-wird-an-nabawi:en"]?.bookmarks).toEqual(["p-137"]);
    expect(normalized["dalil-al-mutamir-full:en"]?.bookmarks).toEqual(["p-138"]);
  });
  it("keeps full-source and both adaptation records independent when saving or removing full-source bookmarks", () => {
    const legacy = {
      "dalil-al-mutamir": { position: { unitId: "p-8", offset: 0.3 }, bookmarks: ["p-6"], contentLanguage: "en" },
      "dalil-al-mutamir:en": { position: { unitId: "p-9", offset: 0.5 }, bookmarks: ["p-9"] },
    };
    localStorage.setItem(LEARNING_STATE_KEY, JSON.stringify(legacy));
    updateLearningState("dalil-al-mutamir-full", () => ({
      position: { unitId: "p-103", offset: 0.4 },
      bookmarks: ["p-103"],
    }));
    expect(readLearningState()).toEqual({
      ...legacy,
      "dalil-al-mutamir-full": { position: { unitId: "p-103", offset: 0.4 }, bookmarks: ["p-103"] },
    });
    updateLearningState("dalil-al-mutamir-full", (previous) => ({ ...previous, bookmarks: [] }));
    expect(readLearningState()["dalil-al-mutamir"]).toEqual(legacy["dalil-al-mutamir"]);
    expect(readLearningState()["dalil-al-mutamir:en"]).toEqual(legacy["dalil-al-mutamir:en"]);
    expect(readLearningState()["dalil-al-mutamir-full"]?.position?.unitId).toBe("p-103");
    expect(normalizeLearningState({ "unknown-book:en": { bookmarks: ["p-103"] } })).toEqual({});
  });
  it("preserves optional visit recency while rejecting malformed values and retaining legacy records", () => {
    for (const invalid of [-1, 0, 1.5, NaN, Infinity, "100", null]) {
      expect(normalizeLearningState({ "al-mukhtar": { bookmarks: ["p-3"], lastReadAt: invalid } })).toEqual({
        "al-mukhtar": { bookmarks: ["p-3"] },
      });
    }
    const legacy = { bookmarks: ["p-6"], position: { unitId: "p-6", offset: 0.3 } };
    updateLearningState("dalil-al-mutamir", () => legacy);
    updateLearningState("dalil-al-mutamir", (previous) => ({ ...previous, lastReadAt: 1795669000000 }));
    expect(readLearningState()["dalil-al-mutamir"]).toEqual({ ...legacy, lastReadAt: 1795669000000 });
  });
  it("keeps legacy Arabic records and separate English positions/bookmarks without migration", () => {
    const arabic = { position: { unitId: "p-8", offset: 0.35 }, bookmarks: ["p-6"] };
    localStorage.setItem(LEARNING_STATE_KEY, JSON.stringify({ "dalil-al-mutamir": arabic }));
    updateLearningState("dalil-al-mutamir:en", () => ({
      position: { unitId: "p-9", offset: 0.6 },
      bookmarks: ["p-9"],
    }));
    updateLearningState("dalil-al-mutamir", (previous) => ({ ...previous, contentLanguage: "en" }));
    expect(readLearningState()["dalil-al-mutamir"]).toEqual({ ...arabic, contentLanguage: "en" });
    expect(readLearningState()["dalil-al-mutamir:en"]).toEqual({
      position: { unitId: "p-9", offset: 0.6 },
      bookmarks: ["p-9"],
    });
    expect(
      normalizeLearningState({
        "al-mukhtar:en": { bookmarks: ["p-1"] },
        "al-mukhtar": { bookmarks: [], contentLanguage: "en" },
      }),
    ).toEqual({ "al-mukhtar": { bookmarks: [], contentLanguage: "en" }, "al-mukhtar:en": { bookmarks: ["p-1"] } });
  });
  it.each(["al-mukhtar", "al-wird-an-nabawi", "dalil-al-mutamir-full"] as const)(
    "keeps the new English source record separate from existing Arabic state for %s",
    (id) => {
      const arabic = { bookmarks: ["p-5"], position: { unitId: "p-5", offset: 0.3 } };
      updateLearningState(id, () => arabic);
      updateLearningState(`${id}:en`, () => ({ bookmarks: ["p-9"], position: { unitId: "p-9", offset: 0.8 } }));
      expect(readLearningState()[id]).toEqual(arabic);
      expect(readLearningState()[`${id}:en`]?.bookmarks).toEqual(["p-9"]);
      updateLearningState(`${id}:en`, (previous) => ({ ...previous, bookmarks: [] }));
      expect(readLearningState()[id]).toEqual(arabic);
    },
  );
  it("normalizes malformed data without touching devotional completion", () => {
    expect(
      normalizeLearningState({
        "al-mukhtar": { position: { unitId: "p-32", offset: 7 }, bookmarks: ["p-3", "p-3", "javascript:bad", null] },
        "dalil-al-mutamir": { position: { unitId: "p-2", offset: "bad" } },
        unknown: { bookmarks: ["p-1"] },
      }),
    ).toEqual({
      "al-mukhtar": { position: { unitId: "p-32", offset: 1 }, bookmarks: ["p-3"] },
      "dalil-al-mutamir": { bookmarks: [] },
    });
    expect(normalizeLearningState(null)).toEqual({});
    expect(normalizeLearningState([])).toEqual({});
  });

  it("keeps position when bookmarking and detects same-document erasure", () => {
    updateLearningState("al-mukhtar", () => ({ position: { unitId: "p-32", offset: 0.4 }, bookmarks: [] }));
    updateLearningState("al-mukhtar", (previous) => ({ ...previous, bookmarks: ["p-32"] }));
    expect(JSON.parse(localStorage.getItem(LEARNING_STATE_KEY)!)["al-mukhtar"].position.offset).toBe(0.4);
    const snapshot = readLearningState();
    expect(readLearningState()).toBe(snapshot);
    localStorage.removeItem(LEARNING_STATE_KEY);
    expect(readLearningState()).toEqual({});
  });

  it("clears private reading records during sign-out and full data erasure", async () => {
    const notify = vi.fn();
    const stop = subscribeLearningState(notify);
    updateLearningState("al-mukhtar", () => ({ bookmarks: ["p-1"] }));
    clearPrivateStoredAppData();
    await Promise.resolve();
    expect(readLearningState()).toEqual({});
    expect(notify).toHaveBeenCalled();
    updateLearningState("al-mukhtar", () => ({ bookmarks: ["p-2"] }));
    clearStoredAppData();
    expect(readLearningState()).toEqual({});
    stop();
  });

  it("keeps a session change and reports denied writes", () => {
    readLearningState();
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Denied");
    });
    try {
      expect(updateLearningState("al-mukhtar", () => ({ bookmarks: ["p-4"] }))).toBe(false);
      expect(readLearningState()["al-mukhtar"]?.bookmarks).toEqual(["p-4"]);
    } finally {
      write.mockRestore();
    }
  });

  it("persists reader preferences and passage bookmarks safely across reloads", () => {
    expect(readLearningReaderPreferences()).toEqual(DEFAULT_LEARNING_READER_PREFERENCES);
    expect(
      normalizeLearningReaderPreferences({
        readingMode: "invalid",
        readerTheme: "paper",
        readerTextStep: 99,
        lineSpacing: "relaxed",
      }),
    ).toEqual({
      readingMode: "paged",
      readerTheme: "paper",
      readerTextStep: 0,
      lineSpacing: "relaxed",
    });

    const listener = vi.fn();
    const stop = subscribeLearningReaderPreferences(listener);
    expect(
      updateLearningReaderPreferences(() => ({
        readingMode: "continuous",
        readerTheme: "paper",
        readerTextStep: 3,
        lineSpacing: "compact",
      })),
    ).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(readLearningReaderPreferences()).toEqual({
      readingMode: "continuous",
      readerTheme: "paper",
      readerTextStep: 3,
      lineSpacing: "compact",
    });

    updateLearningState("al-mukhtar", () => ({
      bookmarks: ["p-16"],
      passageBookmarks: [
        { id: "p-16#1", unitId: "p-16", sourcePage: 16, title: "دعاء 50", preview: "اللهم إني أسألك..." },
      ],
    }));
    expect(readLearningState()["al-mukhtar"]?.passageBookmarks).toHaveLength(1);

    // Sign-out wipes private reading/bookmark records while keeping device typography/theme preferences.
    clearPrivateStoredAppData();
    expect(readLearningReaderPreferences().readingMode).toBe("continuous");
    clearStoredAppData();
    expect(localStorage.getItem(LEARNING_READER_PREFS_KEY)).toBeNull();
    stop();
  });

  it("validates paired exact-resume readingPage and packSha256 hints on books while stripping invalid or unbook entries", () => {
    const validSha = "a1b2c3d4".repeat(8);
    const normalized = normalizeLearningState({
      "al-mukhtar": {
        position: { unitId: "p-15", offset: 0.25, readingPage: "p-15:2", packSha256: validSha },
      },
      "al-mukhtar:en": {
        position: { unitId: "p-15", offset: 0.5, readingPage: "p-15:2" },
      },
      "al-wird-an-nabawi": {
        position: { unitId: "p-3", offset: 0, readingPage: "p-0", packSha256: validSha },
      },
      "al-wird-an-nabawi:en": {
        position: { unitId: "p-3", offset: 0, readingPage: "p-3:2", packSha256: "not-a-sha" },
      },
      "guide-wudu": {
        position: { unitId: "w02", offset: 0, readingPage: "p-2", packSha256: validSha },
      },
    });
    expect(normalized["al-mukhtar"]?.position).toEqual({
      unitId: "p-15",
      offset: 0.25,
      readingPage: "p-15:2",
      packSha256: validSha,
    });
    expect(normalized["al-mukhtar:en"]?.position).toEqual({ unitId: "p-15", offset: 0.5 });
    expect(normalized["al-wird-an-nabawi"]?.position).toEqual({ unitId: "p-3", offset: 0 });
    expect(normalized["al-wird-an-nabawi:en"]?.position).toEqual({ unitId: "p-3", offset: 0 });
    expect(normalized["guide-wudu"]?.position).toEqual({ unitId: "w02", offset: 0 });
  });
});
