import { describe, expect, it, vi } from "vitest";
import { parseHash, parseLocation, routeToHash } from "./routing";

describe("routeToHash", () => {
  it("round trips every achievement detail and rejects unavailable identities", () => {
    for (const progressAchievement of ["reading", "juz", "morning", "evening", "practice", "recall"] as const) {
      const route = { view: "progress" as const, progressPeriod: "week" as const, progressAchievement };
      expect(parseHash(routeToHash(route)!)).toEqual(route);
    }
    expect(parseHash("#/progress/week/unknown")).toBeNull();
  });
  it("opens Forty Hadith in ordinary production without a review flag", () => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("__LEARNING_REVIEW__", false);
    try {
      const route = { view: "nawawi" as const };
      expect(routeToHash(route)).toBe("#/learn/nawawi");
      expect(parseHash("#/learn/nawawi")).toEqual(route);
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    }
  });
  it("round-trips the dedicated Daily Hadith reading page", () => {
    const route = { view: "daily_hadith" as const };
    expect(routeToHash(route)).toBe("#/learn/daily-hadith");
    expect(parseHash("#/learn/daily-hadith")).toEqual(route);
  });
  it("round-trips all complete English source routes in ordinary production and rejects unknown languages", () => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("__LEARNING_REVIEW__", false);
    try {
      for (const learningResourceId of [
        "al-mukhtar",
        "dalil-al-mutamir",
        "al-wird-an-nabawi",
        "dalil-al-mutamir-full",
      ] as const) {
        const route = {
          view: "learning_reader" as const,
          learningResourceId,
          learningUnitId: "p-8",
          learningLanguage: "en" as const,
        };
        expect(parseHash(routeToHash(route)!)).toEqual(route);
      }
      expect(parseHash("#/learn/al-mukhtar/p-8?lang=fr")).toBeNull();
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    }
  });
  it("keeps Learn resource and source-section links stable without changing Azkar routes", () => {
    expect(routeToHash({ view: "learn" })).toBe("#/learn");
    for (const learningResourceId of [
      "al-mukhtar",
      "dalil-al-mutamir",
      "al-wird-an-nabawi",
      "dalil-al-mutamir-full",
    ] as const) {
      const route = { view: "learning_reader" as const, learningResourceId, learningUnitId: "p-32" };
      expect(parseHash(routeToHash(route)!)).toEqual(route);
    }
    for (const hash of [
      "#/learn/missing",
      "#/learn/al-mukhtar/p-0",
      "#/learn/al-mukhtar/../p-3",
      "#/learn/al-mukhtar/p-3/extra",
    ])
      expect(parseHash(hash)).toBeNull();
    expect(parseHash("#/azkar/saved")).toEqual({ view: "library", librarySection: "saved" });
  });
  it("keeps explicit Progress snapshots and rolling ranges distinct from the default destination", () => {
    for (const progressPeriod of ["day", "week", "month", "year", "last30"] as const) {
      const route = { view: "progress" as const, progressPeriod };
      expect(parseHash(routeToHash(route)!)).toEqual(route);
    }
    expect(parseHash("#/progress")).toEqual({ view: "progress" });
  });
  it("round trips the dedicated prayer location panel and preserves notifications links", () => {
    for (const settingsPanel of ["appearance", "prayer", "location", "notifications", "audio", "downloads"] as const) {
      const route = { view: "settings" as const, settingsPanel };
      expect(parseHash(routeToHash(route)!)).toEqual(route);
    }
  });
  it("round trips temporary routine and prayer context without changing legacy routes", () => {
    const route = {
      view: "reader" as const,
      categoryId: "after_prayer" as const,
      index: 3,
      routineMode: "complete" as const,
      subCategory: "fajr" as const,
    };
    expect(parseHash(routeToHash(route)!)).toEqual(route);
    expect(parseHash("#/azkar/morning/4?mode=invalid&prayer=invalid")).toEqual({
      view: "reader",
      categoryId: "morning",
      index: 3,
    });
  });
  it("maps the primary destinations to stable paths", () => {
    expect(routeToHash({ view: "home" })).toBe("#/home");
    expect(routeToHash({ view: "more" })).toBe("#/more");
    expect(routeToHash({ view: "qibla" })).toBe("#/qibla");
    expect(routeToHash({ view: "library" })).toBe("#/azkar");
    expect(routeToHash({ view: "progress" })).toBe("#/progress");
    expect(routeToHash({ view: "settings" })).toBe("#/settings");
    expect(routeToHash({ view: "friday_salawat" })).toBe("#/friday/salawat");
    expect(routeToHash({ view: "custom_counter" })).toBe("#/counter");
    expect(routeToHash({ view: "khatmah" })).toBe("#/quran");
    expect(routeToHash({ view: "khatmah", page: 50 })).toBe("#/quran/50");
    expect(routeToHash({ view: "khatmah_overview" })).toBe("#/quran-wird");
    expect(routeToHash({ view: "wird_benefits" })).toBe("#/quran-wird/benefits");
  });

  it("includes the collection and a one-based zikr position", () => {
    expect(routeToHash({ view: "category", categoryId: "morning" })).toBe("#/azkar/morning");
    expect(routeToHash({ view: "reader", categoryId: "before_sleep", index: 4 })).toBe("#/azkar/before-sleep/5");
  });

  it("keeps meaningful secondary destinations bookmarkable", () => {
    expect(routeToHash({ view: "library", librarySection: "saved" })).toBe("#/azkar/saved");
    expect(routeToHash({ view: "progress", progressPeriod: "month" })).toBe("#/progress/month");
    expect(routeToHash({ view: "settings", settingsPanel: "audio" })).toBe("#/settings/audio");

    expect(parseHash("#/azkar/saved")).toEqual({ view: "library", librarySection: "saved" });
    expect(parseHash("#/progress/year")).toEqual({ view: "progress", progressPeriod: "year" });
    expect(parseHash("#/settings/accessibility")).toEqual({ view: "settings", settingsPanel: "accessibility" });
  });

  it("encodes the search query so Arabic survives a round trip", () => {
    const hash = routeToHash({ view: "search", query: "الله" });
    expect(parseHash(hash!)).toEqual({ view: "search", query: "الله" });
    expect(routeToHash({ view: "search" })).toBe("#/search");
  });

  it("keeps onboarding and auth steps out of the URL", () => {
    expect(routeToHash({ view: "splash" })).toBeNull();
    expect(routeToHash({ view: "otp" })).toBeNull();
    expect(routeToHash({ view: "auth-callback" })).toBeNull();
  });
});

describe("parseHash", () => {
  it("retains legacy Arabic book routes and round-trips only available English editions", () => {
    expect(parseHash("#/learn/dalil-al-mutamir/p-8")).toEqual({
      view: "learning_reader",
      learningResourceId: "dalil-al-mutamir",
      learningUnitId: "p-8",
    });
    const english = {
      view: "learning_reader",
      learningResourceId: "dalil-al-mutamir",
      learningUnitId: "p-9",
      learningLanguage: "en",
    } as const;
    expect(parseHash(routeToHash(english)!)).toEqual(english);
    for (const id of ["al-mukhtar", "al-wird-an-nabawi", "dalil-al-mutamir-full"]) {
      expect(parseHash(`#/learn/${id}/p-8?lang=en`)).toEqual({
        view: "learning_reader",
        learningResourceId: id,
        learningUnitId: "p-8",
        learningLanguage: "en",
      });
    }
    expect(parseHash("#/learn/dalil-al-mutamir?lang=fr")).toBeNull();
  });
  it("round-trips every linkable view", () => {
    for (const route of [
      { view: "home" },
      { view: "more" },
      { view: "qibla" },
      { view: "library" },
      { view: "progress" },
      { view: "settings" },
      { view: "benefits" },
      { view: "friday" },
      { view: "friday_salawat" },
      { view: "custom_counter" },
      { view: "khatmah_overview" },
      { view: "wird_benefits" },
      { view: "category", categoryId: "morning" },
      { view: "category", categoryId: "comprehensive_duas" },
    ] as const) {
      expect(parseHash(routeToHash(route)!)).toEqual(route);
    }
  });

  it("round-trips Quran reader page numbers", () => {
    expect(parseHash("#/quran")).toEqual({ view: "khatmah" });
    expect(parseHash("#/mushaf")).toEqual({ view: "khatmah" });
    expect(routeToHash({ view: "khatmah", page: 1 })).toBe("#/quran/1");
    expect(parseHash("#/quran/1")).toEqual({ view: "khatmah", page: 1 });
    expect(parseHash("#/quran/50")).toEqual({ view: "khatmah", page: 50 });
    expect(parseHash("#/mushaf/100")).toEqual({ view: "khatmah", page: 100 });
  });

  it("reads a reader position back as a zero-based index", () => {
    expect(parseHash("#/azkar/morning/5")).toEqual({ view: "reader", categoryId: "morning", index: 4 });
  });

  it("rejects unknown collections and nonsense positions", () => {
    expect(parseHash("#/azkar/not-a-collection")).toBeNull();
    expect(parseHash("#/azkar/morning/0")).toBeNull();
    expect(parseHash("#/azkar/morning/abc")).toBeNull();
    expect(parseHash("#/progress/decade")).toBeNull();
    expect(parseHash("#/settings/not-a-panel")).toBeNull();
    expect(parseHash("#/hometae")).toBeNull();
    expect(parseHash("")).toBeNull();
  });
});

describe("parseLocation", () => {
  it("routes the OAuth return before anything else", () => {
    expect(parseLocation("?view=auth-callback", "#/home")).toEqual({ view: "auth-callback" });
  });

  it("prefers the hash over a legacy query parameter", () => {
    expect(parseLocation("?view=friday", "#/progress")).toEqual({ view: "progress" });
  });

  it("still honours legacy ?view= links", () => {
    expect(parseLocation("?view=custom_counter", "")).toEqual({ view: "custom_counter" });
    expect(parseLocation("?view=progress", "")).toEqual({ view: "progress" });
  });

  it("returns null for an invalid view so the app can fall back", () => {
    expect(parseLocation("?view=hometae", "")).toBeNull();
    expect(parseLocation("", "")).toBeNull();
  });
});
