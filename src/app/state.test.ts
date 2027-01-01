import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_APP_STATE,
  MAX_STORED_SESSIONS,
  clearPrivateAppData,
  clearPrivateStoredAppData,
  clearStoredAppData,
  fromCompletedSets,
  loadAppState,
  mergeAppStates,
  normalizeAppState,
  normalizeMasbahaState,
  resetDailyMasbahaState,
  resetDailyPartialCounts,
  resetStoredSettings,
  saveAppState,
  toCompletedSets,
} from "./state";
import { getProgressDayKey, shiftProgressDayKey } from "./progress";

describe("app state persistence", () => {
  it("starts with the owner's Arabic night-paper reading defaults without replacing saved choices", () => {
    const fresh = normalizeAppState({}).settings;
    expect(fresh).toMatchObject({
      language: "ar",
      themeMode: "midnight",
      paperTexture: true,
      zikrFont: "clear",
      textSize: "medium",
      readerToolLabels: false,
    });
    const saved = normalizeAppState({
      settings: { language: "en", themeMode: "light", paperTexture: false, zikrFont: "naskh", readerToolLabels: true },
    }).settings;
    expect(saved).toMatchObject({
      language: "en",
      themeMode: "light",
      paperTexture: false,
      zikrFont: "naskh",
      readerToolLabels: true,
    });
  });
  it("defaults the reversible prayer strip to classic and accepts refined", () => {
    expect(normalizeAppState({}).settings.prayerStripVariant).toBe("classic");
    expect(normalizeAppState({ settings: { prayerStripVariant: "refined" } }).settings.prayerStripVariant).toBe(
      "refined",
    );
    expect(normalizeAppState({ settings: { prayerStripVariant: "unknown" } }).settings.prayerStripVariant).toBe(
      "classic",
    );
  });
  it("defaults the five prayer cards to visible and preserves the visibility preference", () => {
    expect(normalizeAppState({}).settings.showPrayerCards).toBe(true);
    expect(normalizeAppState({ settings: { showPrayerCards: false } }).settings.showPrayerCards).toBe(false);
  });
  it("keeps the timetable order on the device across reload and foreign merges", () => {
    expect(normalizeAppState({}).settings.prayerCardsAboveCountdown).toBe(false);
    expect(
      normalizeAppState({ settings: { prayerCardsAboveCountdown: "true" } }).settings.prayerCardsAboveCountdown,
    ).toBe(false);
    const local = normalizeAppState({ settings: { prayerCardsAboveCountdown: true } });
    expect(saveAppState(local)).toBe(true);
    expect(loadAppState().settings.prayerCardsAboveCountdown).toBe(true);
    expect(mergeAppStates(local, DEFAULT_APP_STATE).settings.prayerCardsAboveCountdown).toBe(true);
    expect(mergeAppStates(DEFAULT_APP_STATE, local).settings.prayerCardsAboveCountdown).toBe(false);
  });
  it("normalizes and remembers the local paper texture choice across reload and foreign merges", () => {
    expect(normalizeAppState({}).settings.paperTexture).toBe(true);
    expect(normalizeAppState({ settings: { paperTexture: "false" } }).settings.paperTexture).toBe(true);
    const local = normalizeAppState({ settings: { paperTexture: false } });
    expect(saveAppState(local)).toBe(true);
    expect(loadAppState().settings.paperTexture).toBe(false);
    expect(mergeAppStates(local, DEFAULT_APP_STATE).settings.paperTexture).toBe(false);
    expect(mergeAppStates(DEFAULT_APP_STATE, local).settings.paperTexture).toBe(true);
  });
  it("migrates the combined Ruqyah bookmark and completion to all three surahs without changing history", () => {
    const session = {
      id: "before-ruqyah-split",
      category: "illness_ruqyah",
      completedAt: "2026-10-14T12:00:00.000Z",
      completedCount: 8,
      totalCount: 8,
      durationSeconds: 120,
      isComplete: true,
    };
    const old = {
      savedZikrIds: ["ir-ref-5", "ir-ref-5a", "ir-ref-6"],
      completed: { illness_ruqyah: ["ir-ref-5", "ir-ref-5b"] },
      sessions: [session],
    };
    const state = normalizeAppState(old);
    expect(state.savedZikrIds).toEqual(["ir-ref-5a", "ir-ref-5b", "ir-ref-5c", "ir-ref-6"]);
    expect(state.completed.illness_ruqyah).toEqual(["ir-ref-5a", "ir-ref-5b", "ir-ref-5c"]);
    expect(state.sessions).toEqual([session]);
    expect(normalizeAppState(state)).toEqual(state);
    expect(old.savedZikrIds).toContain("ir-ref-5");
  });

  it("migrates older synced Ruqyah identities through the same merge boundary", () => {
    const incoming = {
      ...DEFAULT_APP_STATE,
      savedZikrIds: ["ir-ref-5"],
      completed: { ...DEFAULT_APP_STATE.completed, illness_ruqyah: ["ir-ref-5"] },
    };
    const merged = mergeAppStates(DEFAULT_APP_STATE, incoming);
    expect(merged.savedZikrIds).toEqual(["ir-ref-5a", "ir-ref-5b", "ir-ref-5c"]);
    expect(merged.completed.illness_ruqyah).toEqual(["ir-ref-5a", "ir-ref-5b", "ir-ref-5c"]);
    expect(mergeAppStates(merged, incoming)).toEqual(merged);
  });

  it("preserves legacy numeric Ruqyah completion identities after the split", () => {
    const state = normalizeAppState({ completed: { illness_ruqyah: [4, 5, 7, 99] } });
    expect(state.completed.illness_ruqyah).toEqual(["ir-baqarah", "ir-ref-5a", "ir-ref-5b", "ir-ref-5c", "ir-ref-6"]);
  });

  it("preserves partial Ruqyah repetitions and gives explicit new-surah counts precedence", () => {
    const state = normalizeAppState({
      partialZikrCounts: { "ir-ref-5": 1, "ir-ref-5a": 2, unrelated: 4 },
    });
    expect(state.partialZikrCounts).toEqual({
      "ir-ref-5a": 2,
      "ir-ref-5b": 1,
      "ir-ref-5c": 1,
      unrelated: 4,
    });
    expect(normalizeAppState(state)).toEqual(state);
  });

  beforeEach(() => window.localStorage.clear());

  it("normalizes, merges and reloads the independent Home image preference", () => {
    expect(normalizeAppState({ settings: { homeWirdImages: "yes" } }).settings.homeWirdImages).toBe(false);
    const state = normalizeAppState({ settings: { homeWirdImages: true, reduceTransparency: true } });
    saveAppState(state);
    expect(loadAppState().settings).toMatchObject({ homeWirdImages: true, reduceTransparency: true });
    expect(mergeAppStates(state, { settings: { homeWirdImages: false } }).settings).toMatchObject({
      homeWirdImages: false,
      reduceTransparency: true,
    });
  });

  it("normalizes and reloads the device-only wird progress style without altering records", () => {
    for (const value of [undefined, null, "unknown", 1]) {
      expect(normalizeAppState({ settings: { wirdProgressStyle: value } }).settings.wirdProgressStyle).toBe("ring");
    }
    const state = normalizeAppState({ settings: { wirdProgressStyle: "line" }, savedZikrIds: ["m-hm-77m"] });
    expect(normalizeAppState(state)).toEqual(state);
    saveAppState(state);
    expect(loadAppState().settings.wirdProgressStyle).toBe("line");
    const merged = mergeAppStates(state, { settings: { wirdProgressStyle: "ring" } });
    expect(merged.settings.wirdProgressStyle).toBe("line");
    expect(merged.savedZikrIds).toEqual(state.savedZikrIds);
    expect(
      mergeAppStates(normalizeAppState({}), { settings: { wirdProgressStyle: "line" } }).settings.wirdProgressStyle,
    ).toBe("ring");
    expect(resetStoredSettings()).toBe(true);
    expect(loadAppState().settings.wirdProgressStyle).toBe("ring");
    expect(loadAppState().savedZikrIds).toEqual(state.savedZikrIds);
  });

  it("resets all known collection counts daily but retains weekly Al-Kahf and unknown forward-compatible values", () => {
    expect(
      resetDailyPartialCounts({
        "m-hm-77m": 1,
        "ap-tasbeeh-subhanallah": 30,
        "tr-ref-1": 12,
        "friday-kahf": 1,
        unknown: 2,
      }),
    ).toEqual({
      "friday-kahf": 1,
      unknown: 2,
    });
  });
  it("restarts Comprehensive duas next day while preserving saved items and sessions", () => {
    const session = {
      id: "dua-history",
      category: "comprehensive_duas",
      completedAt: "2026-10-20T12:00:00Z",
      completedCount: 1,
      totalCount: 10,
      durationSeconds: 30,
      isComplete: false,
    };
    const state = normalizeAppState({
      lastActiveDayKey: "2000-01-01",
      completed: { comprehensive_duas: ["comprehensive-dua-01"], travel: ["tr-hm-1"] },
      partialZikrCounts: { "comprehensive-dua-01": 2, "friday-dua-01": 1, "travel-progress": 5 },
      savedZikrIds: ["comprehensive-dua-01"],
      sessions: [session],
    });
    expect(state.completed.comprehensive_duas).toEqual([]);
    expect(state.partialZikrCounts).toEqual({ "travel-progress": 5 });
    expect(state.savedZikrIds).toContain("comprehensive-dua-01");
    expect(state.sessions).toContainEqual(session);
  });

  it("returns defaults when storage is empty", () => {
    expect(loadAppState()).toEqual(DEFAULT_APP_STATE);
  });

  it("round-trips a valid state", () => {
    const state = {
      ...DEFAULT_APP_STATE,
      settings: {
        ...DEFAULT_APP_STATE.settings,
        location: {
          ...DEFAULT_APP_STATE.settings.location!,
          latitude: 31.2001,
          longitude: 29.9187,
          cityName: "Alexandria",
          calculationMethod: 4,
        },
      },
      profile: { ...DEFAULT_APP_STATE.profile, displayName: "Ahmed" },
    };
    expect(saveAppState(state)).toBe(true);
    expect(loadAppState()).toMatchObject({
      profile: { displayName: "Ahmed" },
      settings: {
        location: {
          latitude: 31.2001,
          longitude: 29.9187,
          cityName: "Alexandria",
          calculationMethod: 4,
        },
      },
    });
  });

  it("normalizes Quran reading context and a custom wird plan without trusting invalid values", () => {
    const valid = normalizeAppState({
      quranReadingPosition: { page: 22, surahNumber: 2, ayahNumber: 142, juzNumber: 2 },
      quranWirdPlan: { kind: "custom", dailyPages: 11, durationDays: 55 },
    });
    const invalid = normalizeAppState({
      quranReadingPosition: { page: 700, surahNumber: 200 },
      quranWirdPlan: { kind: "custom", dailyPages: 0, durationDays: 700 },
    });

    expect(valid.quranReadingPosition).toEqual({ page: 22, surahNumber: 2, ayahNumber: 142, juzNumber: 2 });
    expect(valid.quranWirdPlan).toEqual({ kind: "custom", dailyPages: 11, durationDays: 55 });
    expect(invalid.quranReadingPosition?.page).toBe(1);
    expect(invalid.quranWirdPlan).toEqual({ kind: "custom", dailyPages: 4 });
  });

  it("reports storage write failures without throwing", () => {
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new DOMException("Storage full", "QuotaExceededError");
    });

    expect(saveAppState(DEFAULT_APP_STATE)).toBe(false);
    write.mockRestore();
  });

  it("clears every app-owned namespace without touching unrelated origin storage", () => {
    const owned = [
      "azkarapp.state.v1",
      "azkarapp.saved-zikr.v1",
      "azkarapp.counter-sound.v1",
      "azkarapp.foreground-reminders.v1",
      "azkarapp.install-dismissed",
      "azkarapp.onboarding-complete.v1",
      "azkarapp.friday-duas.2026-W31",
      "azkarapp.friday-checklist.2026-W31",
      // These four survived the previous hand-maintained key list. Search
      // history and location-derived prayer caches outliving "clear local
      // data" is the part that actually matters.
      "azkarapp_recent_searches_ar",
      "azkarapp.prayer_times_cache.2026-08-09.30.0.31.2.5",
      "azkarapp.prayer_time_zone.30.0.31.2",
      "azkarapp.last-successful-sync.v1",
      "azkarapp.listening-bookmark.v1",
      "azkar.audio-preferences.v1",
      "azkar.audio-content-review.v1",
      "sb-project-ref-auth-token",
    ];
    for (const key of owned) window.localStorage.setItem(key, "x");
    window.localStorage.setItem("unrelated.product.key", "keep");
    // Not swept on purpose: it is the only index of the Cache API audio bucket,
    // so dropping it alone would strand those bytes. See OWNED_STORAGE_PREFIXES.
    window.localStorage.setItem("azkar.audio-downloads.v1", "{}");

    clearStoredAppData();

    for (const key of owned) {
      expect(window.localStorage.getItem(key), `${key} should have been cleared`).toBeNull();
    }
    expect(window.localStorage.getItem("unrelated.product.key")).toBe("keep");
    expect(window.localStorage.getItem("azkar.audio-downloads.v1")).toBe("{}");
  });

  it("clears account-private caches on sign-out without erasing device preferences", () => {
    window.localStorage.setItem(
      "azkarapp.friday-dua-reading.v1",
      '{"dayKey":"2026-11-01","ids":["comprehensive-dua-01"]}',
    );
    window.localStorage.setItem("azkarapp_recent_searches_ar", '["private"]');
    window.localStorage.setItem("azkarapp.prayer_times_cache.2026-08-09.30.0.31.2.5", "{}");
    window.localStorage.setItem("azkarapp.prayer_time_zone.30.0.31.2", "Africa/Cairo");
    window.localStorage.setItem("azkar.audio-preferences.v1", '{"voice":"reader"}');
    window.localStorage.setItem("azkar.audio-downloads.v1", "{}");

    window.localStorage.setItem("azkarapp.listening-bookmark.v1", "private reading");
    clearPrivateStoredAppData();
    expect(window.localStorage.getItem("azkarapp.listening-bookmark.v1")).toBeNull();

    expect(window.localStorage.getItem("azkarapp.friday-dua-reading.v1")).toBeNull();
    expect(window.localStorage.getItem("azkarapp_recent_searches_ar")).toBeNull();
    expect(window.localStorage.getItem("azkarapp.prayer_times_cache.2026-08-09.30.0.31.2.5")).toBeNull();
    expect(window.localStorage.getItem("azkarapp.prayer_time_zone.30.0.31.2")).toBeNull();
    expect(window.localStorage.getItem("azkar.audio-preferences.v1")).not.toBeNull();
    expect(window.localStorage.getItem("azkar.audio-downloads.v1")).toBe("{}");
  });

  it("retains only the newest bounded session history", () => {
    const sessions = Array.from({ length: MAX_STORED_SESSIONS + 5 }, (_, index) => ({
      id: `session-${index}`,
      category: "morning" as const,
      completedAt: new Date(2026, 0, 1, 0, index).toISOString(),
      completedCount: 1,
      totalCount: 1,
      durationSeconds: 1,
      isComplete: true,
    }));

    const normalized = normalizeAppState({ sessions });
    expect(normalized.sessions).toHaveLength(MAX_STORED_SESSIONS);
    expect(normalized.sessions[0]?.id).toBe(`session-${MAX_STORED_SESSIONS + 4}`);
  });

  it("recovers safely from corrupt storage", () => {
    window.localStorage.setItem("azkarapp.state.v1", "not-json");
    expect(loadAppState()).toEqual(DEFAULT_APP_STATE);
  });

  it("migrates the legacy light-mode flag to the new theme model", () => {
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { ...DEFAULT_APP_STATE.settings, themeMode: undefined, darkMode: false } }),
    );
    expect(loadAppState().settings.themeMode).toBe("light");
  });

  it("migrates legacy Mushaf surfaces to the shared app theme model", () => {
    expect(normalizeAppState({ mushafTheme: "parchment" }).mushafTheme).toBe("follow-app");
    expect(normalizeAppState({ mushafTheme: "white" }).mushafTheme).toBe("light");
    expect(normalizeAppState({ mushafTheme: "unknown" }).mushafTheme).toBe("follow-app");
  });

  it("normalizes Mushaf layout and drops retired reader preferences", () => {
    expect(normalizeAppState({ mushafLayout: "spread" }).mushafLayout).toBe("spread");
    expect(normalizeAppState({ mushafLayout: "invalid" }).mushafLayout).toBe("auto");
    const legacy = normalizeAppState({ mushafReadingMode: "comfort", mushafKeepControlsVisible: false });
    expect(legacy).not.toHaveProperty("mushafReadingMode");
    expect(legacy).not.toHaveProperty("mushafKeepControlsVisible");
  });

  it("remembers disabled Mushaf colour swipes locally without remote snapshots replacing them", () => {
    expect(normalizeAppState({}).mushafColorGestures).toBe(true);
    expect(normalizeAppState({ mushafColorGestures: "false" }).mushafColorGestures).toBe(true);
    const base = normalizeAppState({ mushafColorGestures: false });
    expect(base.mushafColorGestures).toBe(false);
    expect(mergeAppStates(base, normalizeAppState({})).mushafColorGestures).toBe(false);
    expect(mergeAppStates(normalizeAppState({}), base).mushafColorGestures).toBe(true);
  });

  it("normalizes and merges Mushaf Tajweed preferences safely", () => {
    const normalized = normalizeAppState({
      mushafTajweed: {
        enabled: true,
        interactive: false,
        highlightStyle: "word-ayah",
        focusedRules: [8, 6, 99, 6, "bad"],
        showRuleExplanations: false,
        followRecitation: false,
        explanationLanguage: "ar",
      },
    } as never);
    expect(normalized.mushafTajweed).toEqual({
      enabled: true,
      interactive: false,
      highlightStyle: "word-ayah",
      focusedRules: [6, 8],
      showRuleExplanations: false,
      followRecitation: false,
      explanationLanguage: "ar",
    });

    const invalid = normalizeAppState({
      mushafTajweed: {
        enabled: "yes",
        highlightStyle: "glow",
        explanationLanguage: "fr",
      },
    } as never);
    expect(invalid.mushafTajweed).toEqual({
      enabled: false,
      interactive: true,
      highlightStyle: "word",
      focusedRules: [],
      showRuleExplanations: true,
      followRecitation: true,
      explanationLanguage: "app",
    });

    const legacyRemote = normalizeAppState({});
    expect(mergeAppStates(normalized, { ...legacyRemote, mushafTajweed: undefined }).mushafTajweed).toEqual(
      normalized.mushafTajweed,
    );
  });

  it("keeps a place in each multi-page surah and drops impossible pages", () => {
    const state = normalizeAppState({
      surahReadingPages: { "friday-kahf": 297, "q-mulk": 0, "q-sajdah": 605, "": 300, "q-yaseen": "440" },
    });

    expect(state.surahReadingPages).toEqual({ "friday-kahf": 297 });
  });

  it("takes the newer place in a surah rather than merging two of them", () => {
    // Two devices cannot both be right about where reading stopped, and the
    // incoming snapshot is the one that just reported it.
    const base = normalizeAppState({ surahReadingPages: { "friday-kahf": 294, "q-mulk": 562 } });
    const incoming = normalizeAppState({ surahReadingPages: { "friday-kahf": 299 } });

    expect(mergeAppStates(base, incoming).surahReadingPages).toEqual({ "friday-kahf": 299, "q-mulk": 562 });
  });

  it("normalizes resilient Quran bookmarks and preserves an adaptive plan range", () => {
    const state = normalizeAppState({
      quranWirdPlan: {
        kind: "custom",
        dailyPages: 20,
        durationDays: 30,
        startedDayKey: "2026-08-24",
        startPage: 22,
        targetPage: 604,
      },
      mushafVerseBookmarks: ["2:255", { verseKey: "2:255", page: 42 }, { verseKey: "18:10", page: 293 }],
      quranReadingBookmark: { page: 293, surahNumber: 18, ayahNumber: 1, juzNumber: 15 },
    });

    expect(state.quranWirdPlan).toMatchObject({ startPage: 22, targetPage: 604 });
    expect(state.mushafVerseBookmarks).toEqual([
      { verseKey: "2:255", page: 42 },
      { verseKey: "18:10", page: 293 },
    ]);
    // DEC-112 retired the manual reading place: it silently and permanently
    // overrode the automatic position, so a stored one is dropped on load.
    expect("quranReadingBookmark" in state).toBe(false);
  });

  it("keeps a valid daily section plan and reads old daily plans without new fields", () => {
    const section = {
      kind: "daily",
      dailyPages: 20,
      dailyUnit: "juz",
      dailyUnits: 1,
      startedDayKey: "2026-08-24",
      startPage: 42,
      targetPage: 604,
    };
    expect(normalizeAppState({ quranWirdPlan: section }).quranWirdPlan).toEqual(section);
    expect(normalizeAppState({ quranWirdPlan: { ...section, dailyUnits: -1 } }).quranWirdPlan).toEqual({
      kind: "daily",
      dailyPages: 20,
      startedDayKey: "2026-08-24",
    });
    expect(normalizeAppState({ quranWirdPlan: { kind: "daily", dailyPages: 4 } }).quranWirdPlan).toEqual({
      kind: "daily",
      dailyPages: 4,
    });
  });

  it("normalizes calendar-month and free-reading plans", () => {
    expect(
      normalizeAppState({
        quranWirdPlan: {
          kind: "gregorianMonth",
          dailyPages: 19,
          durationDays: 31,
          startedDayKey: "2026-08-01",
          startPage: 22,
          targetPage: 604,
        },
      }).quranWirdPlan,
    ).toEqual({
      kind: "gregorianMonth",
      dailyPages: 19,
      durationDays: 31,
      startedDayKey: "2026-08-01",
      startPage: 22,
      targetPage: 604,
    });
    expect(normalizeAppState({ quranWirdPlan: { kind: "free", dailyPages: 99 } }).quranWirdPlan).toEqual({
      kind: "free",
      dailyPages: 0,
    });
    expect(
      normalizeAppState({
        quranWirdPlan: {
          kind: "repeating",
          repeatStartPage: 1,
          repeatEndPage: 20,
          repeatScope: "juz",
          repeatNumber: 1,
        },
      }).quranWirdPlan,
    ).toEqual({
      kind: "repeating",
      dailyPages: 20,
      repeatStartPage: 1,
      repeatEndPage: 20,
      repeatScope: "juz",
      repeatNumber: 1,
    });
  });

  it("normalizes and merges Quran reading days without losing concurrent pages", () => {
    const base = normalizeAppState({ wirdHistory: { "2026-08-24": [42, 41, 42, 0, 605, "43"] } });
    const incoming = normalizeAppState({ wirdHistory: { "2026-08-24": [42, 43] } });
    const merged = mergeAppStates(base, incoming);

    expect(base.wirdHistory).toEqual({ "2026-08-24": [41, 42] });
    expect(merged.wirdHistory).toEqual({ "2026-08-24": [41, 42, 43] });
  });

  it("normalizes and merges in-progress partial zikr counts and clears on private data wipe", () => {
    const base = normalizeAppState({
      partialZikrCounts: { "zikr-1": 30, "bad-zikr": -5, "": 10, invalid: "3" as unknown as number },
    });
    expect(base.partialZikrCounts).toEqual({ "zikr-1": 30 });

    const incoming = normalizeAppState({
      partialZikrCounts: { "zikr-1": 31, "zikr-2": 15 },
    });
    const merged = mergeAppStates(base, incoming);
    expect(merged.partialZikrCounts).toEqual({ "zikr-1": 31, "zikr-2": 15 });

    const wiped = clearPrivateAppData(merged);
    expect(wiped.partialZikrCounts).toEqual({});
  });

  it("migrates Reader-only saved zikr into app state", () => {
    window.localStorage.setItem("azkarapp.saved-zikr.v1", JSON.stringify(["m-hm-75", "m-hm-75", 3]));

    expect(loadAppState().savedZikrIds).toEqual(["m-hm-75"]);
  });

  it("preserves valid comprehensive-dua session progress and saved items", () => {
    const state = normalizeAppState({
      completed: { comprehensive_duas: ["friday-dua-01", "comprehensive-dua-47", "bad-dua"] },
      savedZikrIds: ["comprehensive-dua-36", "bad-dua"],
    });

    expect(state.completed.comprehensive_duas).toEqual(["comprehensive-dua-47", "friday-dua-01"]);
    expect(state.savedZikrIds).toEqual(["comprehensive-dua-36"]);
  });

  it("enables all reminder defaults while retaining an explicit saved opt-out", () => {
    const reminders = normalizeAppState({}).settings.reminders;
    for (const kind of [
      "prayer",
      "morning",
      "evening",
      "before_sleep",
      "after_prayer",
      "friday",
      "fridayDua",
      "beforeFajrDua",
      "fridaySalawat",
      "fastingPreparation",
    ] as const)
      expect(reminders[kind]?.enabled).toBe(true);
    expect(reminders.prayer.prayers).toEqual(["fajr", "dhuhr", "asr", "maghrib", "isha"]);
    expect(
      normalizeAppState({
        settings: { reminders: { morning: { enabled: false, time: "06:45" }, friday: { enabled: false } } },
      }).settings.reminders,
    ).toMatchObject({ morning: { enabled: false, time: "06:45" }, friday: { enabled: false } });
  });

  it("repairs malformed nested settings instead of exposing them to the renderer", () => {
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          themeMode: "sepia",
          textSize: "giant",
          reminders: {
            morning: null,
            evening: { enabled: true, time: "99:72" },
            prayer: { enabled: true, leadMinutes: 42 },
          },
        },
        sessions: [null, { id: "broken" }],
      }),
    );

    const state = loadAppState();
    expect(state.settings.themeMode).toBe("midnight");
    expect(state.settings.textSize).toBe("medium");
    expect(state.settings.reminders).toEqual({
      ...DEFAULT_APP_STATE.settings.reminders,
      evening: { enabled: true, time: DEFAULT_APP_STATE.settings.reminders.evening.time },
      prayer: {
        enabled: true,
        leadMinutes: DEFAULT_APP_STATE.settings.reminders.prayer.leadMinutes,
        prayers: ["fajr", "dhuhr", "asr", "maghrib", "isha"],
      },
    });
    expect(state.sessions).toEqual([]);
  });

  it("migrates legacy progress boundaries to midnight", () => {
    const completedAt = new Date(2026, 6, 18, 2, 30).toISOString();
    const migrated = normalizeAppState({
      settings: { ...DEFAULT_APP_STATE.settings, progressDayStartHour: 4 },
      sessions: [
        {
          id: "legacy-morning",
          category: "morning",
          completedAt,
          completedCount: 5,
          totalCount: 5,
          durationSeconds: 60,
          isComplete: true,
        },
      ],
    });

    expect(migrated.dailyCompletions).toEqual([
      {
        dayKey: "2026-07-18",
        category: "morning",
        timeZone: expect.any(String),
        completionLevel: "complete",
      },
    ]);

    expect(migrated.settings.progressDayStartHour).toBe(0);
  });

  it("starts persisted daily routine progress fresh on a new local date", () => {
    const todayKey = getProgressDayKey();
    const state = normalizeAppState({
      ...DEFAULT_APP_STATE,
      lastActiveDayKey: shiftProgressDayKey(todayKey, -1),
      completed: {
        ...DEFAULT_APP_STATE.completed,
        morning: ["m-hm-75a"],
        travel: ["tr-ref-1"],
        friday_kahf: ["friday-kahf"],
      },
      surahReadingPages: { "friday-kahf": 295, "ir-ref-5a": 604, "q-mulk": 563 },
      khatmahPage: 100,
      mushafBookmarks: [50],
    });

    expect(state.completed.morning).toEqual([]);
    expect(state.completed.travel).toEqual([]);
    expect(state.completed.friday_kahf).toEqual(["friday-kahf"]);
    expect(state.surahReadingPages).toEqual({ "friday-kahf": 295 });
    expect(state.khatmahPage).toBe(100);
    expect(normalizeAppState({ khatmahPage: 100 }).quranReadingPosition).toEqual({ page: 100 });
    expect(state.mushafBookmarks).toEqual([50]);
    expect(state.lastActiveDayKey).toBe(todayKey);
  });

  it("repairs invalid quiet-progress preferences", () => {
    const state = normalizeAppState({
      settings: { quietProgressEnabled: "yes", progressDayStartHour: 12 },
    });

    expect(state.settings.quietProgressEnabled).toBe(true);
    // Asserts the default rather than a literal, so changing the day boundary
    // does not silently break an unrelated repair test.
    expect(state.settings.progressDayStartHour).toBe(DEFAULT_APP_STATE.settings.progressDayStartHour);
  });

  it("normalizes prayer location, method, timezone, and manual adjustments", () => {
    const state = normalizeAppState({
      settings: {
        location: {
          latitude: 31.2,
          longitude: 29.9,
          cityName: "  Alexandria  ",
          calculationMethod: 4,
          autoDetect: false,
          timeZone: "Africa/Cairo",
          adjustments: { fajr: -3.4, isha: 500 },
        },
      },
    });

    expect(state.settings.location).toEqual({
      latitude: 31.2,
      longitude: 29.9,
      cityName: "Alexandria",
      calculationMethod: 4,
      autoDetect: false,
      timeZone: "Africa/Cairo",
      adjustments: { fajr: -3, dhuhr: 0, asr: 0, maghrib: 0, isha: 120 },
    });
  });

  it("migrates legacy completion indexes by the pre-arrangement order and drops invalid indexes", () => {
    const state = normalizeAppState({
      completed: {
        morning: [0, 5, 999],
        evening: [],
        before_sleep: [],
        waking_up: [],
        home: [],
        mosque: [],
        after_prayer: [],
        restroom: [],
        food_drink: [],
        travel: [],
      },
    });

    expect(state.completed.morning).toEqual(["m-hm-77m"]);
  });

  it("clears account-owned private data while preserving device preferences", () => {
    const cleared = clearPrivateAppData({
      ...DEFAULT_APP_STATE,
      settings: { ...DEFAULT_APP_STATE.settings, themeMode: "light" },
      profile: {
        displayName: "Ahmed",
        email: "ahmed@example.com",
        avatarUrl: "",
        isGuest: false,
        accountUserId: "account-a",
      },
      completed: {
        ...DEFAULT_APP_STATE.completed,
        morning: ["m-hm-77m"],
      },
      sessions: [
        {
          id: "private-session",
          category: "morning",
          completedAt: new Date(2026, 6, 18, 9).toISOString(),
          completedCount: 1,
          totalCount: 1,
          durationSeconds: 10,
          isComplete: true,
        },
      ],
      dailyCompletions: [{ dayKey: "2026-07-18", category: "morning", timeZone: "Africa/Cairo" }],
      savedZikrIds: ["m-hm-75"],
    });

    expect(cleared.settings.themeMode).toBe("light");
    expect(cleared.profile).toEqual(DEFAULT_APP_STATE.profile);
    expect(cleared.completed.morning).toEqual([]);
    expect(cleared.sessions).toEqual([]);
    expect(cleared.dailyCompletions).toEqual([]);
    expect(cleared.savedZikrIds).toEqual([]);
  });
});

describe("state merging", () => {
  it("deduplicates completed items", () => {
    const incoming = {
      completed: {
        ...DEFAULT_APP_STATE.completed,
        morning: ["m-hm-76a", "m-hm-76a", "m-hm-75"],
      },
    };
    const merged = mergeAppStates(DEFAULT_APP_STATE, incoming);
    expect(merged.completed.morning).toEqual(["m-hm-75", "m-hm-76a"]);
  });

  it("serializes completion sets in stable order", () => {
    expect(
      fromCompletedSets({
        ...toCompletedSets(DEFAULT_APP_STATE.completed),
        morning: new Set(["m-hm-76a", "m-hm-75"]),
      }).morning,
    ).toEqual(["m-hm-75", "m-hm-76a"]);
  });

  it("merges saved zikr without duplicates", () => {
    const base = { ...DEFAULT_APP_STATE, savedZikrIds: ["m-hm-75"] };
    const merged = mergeAppStates(base, { savedZikrIds: ["m-hm-75", "e-hm-79"] });

    expect(merged.savedZikrIds).toEqual(["e-hm-79", "m-hm-75"]);
  });

  it("merges sessions by stable ID and keeps the incoming version", () => {
    const baseSession = {
      id: "stable-session",
      category: "morning" as const,
      completedAt: "2026-07-30T05:00:00.000Z",
      completedCount: 1,
      totalCount: 2,
      durationSeconds: 30,
      isComplete: false,
    };
    const merged = mergeAppStates(
      { ...DEFAULT_APP_STATE, sessions: [baseSession] },
      {
        sessions: [
          { ...baseSession, completedCount: 2, isComplete: true },
          { ...baseSession, id: "second-session", completedAt: "2026-07-30T06:00:00.000Z" },
        ],
      },
    );

    expect(merged.sessions).toHaveLength(2);
    expect(merged.sessions.find((item) => item.id === "stable-session")).toMatchObject({
      completedCount: 2,
      isComplete: true,
    });
  });

  it.each(["phone", "lastPhoneNumber"])("discards obsolete %s data without losing saved progress", (field) => {
    const input = {
      settings: { ...DEFAULT_APP_STATE.settings, forceRtl: true },
      profile: { ...DEFAULT_APP_STATE.profile, displayName: "Legacy", [field]: "+201000000000" },
      savedZikrIds: ["m-hm-75a"],
      partialZikrCounts: { "m-hm-75a": 2 },
    };
    const state = normalizeAppState(input);
    expect(state.profile).toEqual({ ...DEFAULT_APP_STATE.profile, displayName: "Legacy" });
    expect(state.settings.forceRtl).toBe(true);
    expect(state.savedZikrIds).toEqual(input.savedZikrIds);
    expect(state.partialZikrCounts).toEqual(input.partialZikrCounts);
    const merged = mergeAppStates(state, input as unknown as typeof state);
    expect(merged.profile).not.toHaveProperty(field);
    expect(saveAppState(merged)).toBe(true);
    expect(window.localStorage.getItem("azkarapp.state.v1")).not.toContain("+201000000000");
    expect(loadAppState().savedZikrIds).toEqual(input.savedZikrIds);
  });

  it("normalizes invalid remote preferences during merge", () => {
    const incoming = {
      settings: { ...DEFAULT_APP_STATE.settings, themeMode: "sepia", reminders: undefined },
    } as unknown as Parameters<typeof mergeAppStates>[1];

    expect(mergeAppStates(DEFAULT_APP_STATE, incoming).settings).toEqual(DEFAULT_APP_STATE.settings);
  });

  it("restores a remote prayer location over the local location", () => {
    const remoteLocation = {
      latitude: 24.7136,
      longitude: 46.6753,
      cityName: "Riyadh",
      calculationMethod: 4,
      autoDetect: true,
      timeZone: "Asia/Riyadh",
    };

    expect(
      mergeAppStates(DEFAULT_APP_STATE, {
        settings: { ...DEFAULT_APP_STATE.settings, location: remoteLocation },
      }).settings.location,
    ).toMatchObject(remoteLocation);
  });

  it("normalizes completely untrusted snapshots", () => {
    expect(normalizeAppState(null)).toEqual(DEFAULT_APP_STATE);
  });

  it("unions explicit completion ledgers without duplicate leaves", () => {
    const base = {
      ...DEFAULT_APP_STATE,
      dailyCompletions: [{ dayKey: "2026-07-18", category: "morning" as const, timeZone: "Africa/Cairo" }],
    };
    const merged = mergeAppStates(base, {
      dailyCompletions: [
        { dayKey: "2026-07-18", category: "morning", timeZone: "Africa/Cairo" },
        { dayKey: "2026-07-18", category: "evening", timeZone: "Africa/Cairo" },
      ],
    });

    expect(merged.dailyCompletions).toEqual([
      {
        dayKey: "2026-07-18",
        category: "morning",
        timeZone: "Africa/Cairo",
        completionLevel: "complete",
      },
      {
        dayKey: "2026-07-18",
        category: "evening",
        timeZone: "Africa/Cairo",
        completionLevel: "complete",
      },
    ]);
  });
});

describe("prayer tracking persistence", () => {
  it("gives a state written before the field existed an empty array, not undefined", () => {
    // Every stored or synced snapshot from an earlier version lacks this key.
    // It reached the setter untouched, and the first tap did undefined.findIndex.
    const legacy = normalizeAppState({
      settings: { language: "ar" },
      completed: {},
      sessions: [],
      dailyCompletions: [],
      savedZikrIds: [],
    });
    expect(legacy.prayerTracking).toEqual([]);
  });

  it("keys records by day and stable prayer id, dropping anything malformed", () => {
    const normalized = normalizeAppState({
      ...DEFAULT_APP_STATE,
      prayerTracking: [
        { dayKey: "2026-08-17", prayer: "fajr", mosque: true, adhkar: false },
        { dayKey: "2026-08-17", prayer: "not-a-prayer", mosque: true, adhkar: true },
        { dayKey: "", prayer: "asr", mosque: true, adhkar: true },
        // Both flags false carries no information.
        { dayKey: "2026-08-17", prayer: "isha", mosque: false, adhkar: false },
        "nonsense",
      ],
    });
    expect(normalized.prayerTracking).toEqual([{ dayKey: "2026-08-17", prayer: "fajr", mosque: true, adhkar: false }]);
  });

  it("keeps where a prayer was prayed, and the rawātib, alongside the old booleans", () => {
    const state = normalizeAppState({
      prayerTracking: [
        { dayKey: "2026-09-04", prayer: "isha", location: "mosque", adhkar: false },
        { dayKey: "2026-09-04", prayer: "fajr", location: "home", sunnah: true, mosque: false, adhkar: false },
        { dayKey: "2026-09-04", prayer: "asr", location: "elsewhere", mosque: false, adhkar: false },
      ],
    });

    // A record naming the mosque is a mosque record however it was written, so
    // a client that only knows the boolean still reads it correctly.
    expect(state.prayerTracking).toContainEqual({
      dayKey: "2026-09-04",
      prayer: "isha",
      mosque: true,
      adhkar: false,
      location: "mosque",
    });
    expect(state.prayerTracking).toContainEqual({
      dayKey: "2026-09-04",
      prayer: "fajr",
      mosque: false,
      adhkar: false,
      location: "home",
      sunnah: true,
    });
    // An unknown place is not a place: the record carries nothing to record.
    expect(state.prayerTracking.some((record) => record.prayer === "asr")).toBe(false);
  });

  it("merges by (day, prayer) so two devices cannot duplicate a prayer", () => {
    const base = normalizeAppState({
      ...DEFAULT_APP_STATE,
      prayerTracking: [{ dayKey: "2026-08-17", prayer: "fajr", mosque: true, adhkar: false }],
    });
    const merged = mergeAppStates(base, {
      ...DEFAULT_APP_STATE,
      prayerTracking: [
        { dayKey: "2026-08-17", prayer: "fajr", mosque: true, adhkar: true },
        { dayKey: "2026-08-16", prayer: "isha", mosque: true, adhkar: true },
      ],
    });
    const fajr = merged.prayerTracking.filter((r) => r.dayKey === "2026-08-17" && r.prayer === "fajr");
    expect(fajr).toHaveLength(1);
    expect(fajr[0]?.adhkar).toBe(true);
    expect(merged.prayerTracking).toHaveLength(2);
  });

  it("normalizes and merges daily companion habits reliably", () => {
    const state = normalizeAppState({
      ...DEFAULT_APP_STATE,
      dailyHabits: [
        { dayKey: "2026-09-17", habit: "quran_wird", timeZone: "Africa/Cairo" },
        { dayKey: "2026-09-17", habit: "mosque_3", timeZone: "Africa/Cairo" },
        { dayKey: "invalid-day", habit: "quran_wird", timeZone: "UTC" },
        { dayKey: "2026-09-17", habit: "invalid-habit" },
      ],
    });

    expect(state.dailyHabits).toHaveLength(2);
    expect(state.dailyHabits).toContainEqual({
      dayKey: "2026-09-17",
      habit: "quran_wird",
      timeZone: "Africa/Cairo",
    });
    expect(state.dailyHabits).toContainEqual({
      dayKey: "2026-09-17",
      habit: "mosque_3",
      timeZone: "Africa/Cairo",
    });

    // Merging updates mosque tier without duplicating
    const merged = mergeAppStates(state, {
      ...DEFAULT_APP_STATE,
      dailyHabits: [{ dayKey: "2026-09-17", habit: "mosque_5", timeZone: "Africa/Cairo" }],
    });

    expect(merged.dailyHabits).toHaveLength(2);
    expect(merged.dailyHabits?.find((h) => h.habit.startsWith("mosque_"))?.habit).toBe("mosque_5");
  });

  it("normalizes masbaha state and items correctly", () => {
    expect(normalizeMasbahaState(null)).toBeUndefined();
    expect(normalizeMasbahaState("invalid")).toBeUndefined();

    const normalized = normalizeMasbahaState({
      count: 33,
      target: 100,
      laps: 2,
      selectedZikrId: "tasbeeh",
      dayKey: "2026-09-18",
      items: {
        item1: { count: 10, target: 33, laps: 1, dayKey: "2026-09-18" },
        item2: { count: -5, target: "invalid", laps: null },
        "": { count: 5 },
      },
    });

    expect(normalized).toEqual({
      count: 33,
      target: 100,
      laps: 2,
      selectedZikrId: "tasbeeh",
      dayKey: "2026-09-18",
      items: {
        item1: { count: 10, target: 33, laps: 1, dayKey: "2026-09-18" },
        item2: { count: 0, target: 0, laps: 0 },
      },
    });

    // Reset masbaha state on different day
    const reset = resetDailyMasbahaState(normalized!, "2026-09-19");
    expect(reset).toEqual({
      count: 0,
      target: 100,
      laps: 0,
      selectedZikrId: "tasbeeh",
      dayKey: "2026-09-19",
      items: undefined,
    });

    // Reset masbaha state on same day retains count
    const sameDayReset = resetDailyMasbahaState(normalized!, "2026-09-18");
    expect(sameDayReset.count).toBe(33);
    expect(sameDayReset.items?.item1).toBeDefined();
  });
});

describe("explicit Home material", () => {
  it("starts a new installation with one opaque app appearance while retaining legacy snapshots", () => {
    localStorage.removeItem("azkarapp.state.v1");
    expect(loadAppState().settings).toMatchObject({ appMaterial: "solid", homeMaterial: "inherit" });
    expect(normalizeAppState({ settings: { homeMaterial: "glass" } }).settings.homeMaterial).toBe("glass");
    expect(normalizeAppState({ settings: {} }).settings.homeMaterial).toBe("system");
  });
  it("retains global and inherited Home choices across normalization and partial sync", () => {
    expect(normalizeAppState({}).settings.appMaterial).toBe("solid");
    for (const appMaterial of ["system", "glass", "solid"] as const) {
      const state = normalizeAppState({ settings: { appMaterial, homeMaterial: "inherit" } });
      expect(state.settings.appMaterial).toBe(appMaterial);
      expect(state.settings.homeMaterial).toBe("inherit");
      expect(mergeAppStates(state, { settings: { showTranslation: true } }).settings).toMatchObject({
        appMaterial,
        homeMaterial: "inherit",
      });
    }
    expect(normalizeAppState({ settings: { appMaterial: "invalid", homeMaterial: "glass" } }).settings).toMatchObject({
      appMaterial: "solid",
      homeMaterial: "glass",
    });
  });
  it("normalizes old/invalid preferences and preserves explicit choices through merges", () => {
    expect(normalizeAppState({}).settings.homeMaterial).toBe("system");
    expect(normalizeAppState({ settings: { homeMaterial: "invalid" } }).settings.homeMaterial).toBe("system");
    for (const homeMaterial of ["system", "glass", "solid"] as const) {
      const state = normalizeAppState({ settings: { homeMaterial } });
      expect(state.settings.homeMaterial).toBe(homeMaterial);
      expect(mergeAppStates(state, { settings: { homeMaterial } }).settings.homeMaterial).toBe(homeMaterial);
    }
  });
});

describe("reader footer label preference", () => {
  it("defaults absent and invalid values to icons and retains explicit label choices", () => {
    expect(normalizeAppState({}).settings.readerToolLabels).toBe(false);
    expect(normalizeAppState({ settings: { readerToolLabels: "false" } }).settings.readerToolLabels).toBe(false);
    const icons = normalizeAppState({ settings: { readerToolLabels: false } });
    expect(icons.settings.readerToolLabels).toBe(false);
    expect(
      mergeAppStates(icons, { settings: { ...DEFAULT_APP_STATE.settings, readerToolLabels: true } }).settings
        .readerToolLabels,
    ).toBe(true);
    const legacy = { ...DEFAULT_APP_STATE.settings };
    delete legacy.readerToolLabels;
    expect(mergeAppStates(icons, { settings: legacy }).settings.readerToolLabels).toBe(false);
    expect(
      mergeAppStates(DEFAULT_APP_STATE, { settings: { ...legacy, readerToolLabels: false } }).settings.readerToolLabels,
    ).toBe(false);
    saveAppState(icons);
    expect(loadAppState().settings.readerToolLabels).toBe(false);
  });
});

it("remembers English main text locally without accepting another device's preference", () => {
  expect(normalizeAppState({}).settings.readerMeaningOnly).toBe(false);
  expect(normalizeAppState({ settings: { readerMeaningOnly: "true" } }).settings.readerMeaningOnly).toBe(false);
  const local = normalizeAppState({ settings: { readerMeaningOnly: true } });
  expect(saveAppState(local)).toBe(true);
  expect(loadAppState().settings.readerMeaningOnly).toBe(true);
  expect(mergeAppStates(local, DEFAULT_APP_STATE).settings.readerMeaningOnly).toBe(true);
  expect(mergeAppStates(DEFAULT_APP_STATE, local).settings.readerMeaningOnly).toBe(false);
  expect(local.settings.readerMeaningOnly).toBe(true);
});

it("preserves valid per-prayer completion IDs through save, reload and additive merge", () => {
  const local = normalizeAppState({
    completed: { after_prayer: ["fajr:ap-ref-1", "ap-ref-2", "unknown:ap-ref-1", "fajr:unknown", "fajr:asr:ap-ref-1"] },
  });
  expect(local.completed.after_prayer).toEqual(["ap-ref-2", "fajr:ap-ref-1"]);
  saveAppState(local);
  expect(loadAppState().completed.after_prayer).toEqual(local.completed.after_prayer);
  const remote = normalizeAppState({ completed: { after_prayer: ["asr:ap-ref-1", "fajr:ap-ref-1"] } });
  const expected = ["ap-ref-2", "asr:ap-ref-1", "fajr:ap-ref-1"];
  expect(mergeAppStates(local, remote).completed.after_prayer).toEqual(expected);
  expect(mergeAppStates(remote, local).completed.after_prayer).toEqual(expected);
  expect(normalizeAppState(local).completed.after_prayer).toEqual(local.completed.after_prayer);
});

it("rejects prototype-related counter keys while preserving ordinary saved rounds", () => {
  const items = JSON.parse(
    '{"__proto__":{"count":2,"target":33,"laps":0},"constructor":{"count":3,"target":33,"laps":0},"prototype":{"count":5,"target":33,"laps":0},"normal":{"count":4,"target":33,"laps":0}}',
  );
  const saved = normalizeMasbahaState({ count: 0, target: 33, laps: 0, items });
  expect(Object.getPrototypeOf(saved!.items!)).toBeNull();
  for (const key of ["__proto__", "constructor", "prototype"]) expect(Object.hasOwn(saved!.items!, key)).toBe(false);
  expect(saved!.items!.normal.count).toBe(4);
  expect(normalizeMasbahaState(JSON.parse(JSON.stringify(saved)))?.items).toEqual(saved!.items);
  expect(({} as Record<string, unknown>).count).toBeUndefined();
});

it.each([true, false, undefined, null, "true", 1, { value: true }])(
  "persists the RTL override only as a normalized boolean for %j",
  (forceRtl) => {
    const state = normalizeAppState({ settings: { forceRtl } });
    expect(state.settings.forceRtl).toBe(forceRtl === true);
    expect(saveAppState(state)).toBe(true);
    expect(JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.forceRtl).toBe(forceRtl === true);
  },
);
