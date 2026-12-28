import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { ALL_AZKAR } from "./azkar";
import { applyContentReview } from "./contentReview";
import { FRIDAY_KAHF } from "./fridayKahf";
import {
  buildQuranTextSegments,
  getQuranSurahNumber,
  getQuranWordMeaningEntry,
  getAyahWordMeanings,
  getQuranWordMeanings,
  getQuranPassageWordMeanings,
  loadSurahWordMeanings,
  __resetWordMeaningsCacheForTesting,
} from "./quranWordMeanings";

const fridaySurah = applyContentReview(FRIDAY_KAHF.map((zikr) => ({ ...zikr })))[0]!;
const fullSurahs = [...ALL_AZKAR.filter((zikr) => zikr.isSurah), fridaySurah].filter(
  (zikr, index, collection) =>
    collection.findIndex((candidate) => candidate.canonicalKey === zikr.canonicalKey) === index,
);

describe("Quran difficult-word meanings", () => {
  beforeEach(() => {
    __resetWordMeaningsCacheForTesting();
  });

  afterEach(() => {
    __resetWordMeaningsCacheForTesting();
  });

  it("covers every full surah currently available in the app", () => {
    expect(fullSurahs.map(getQuranSurahNumber).sort((left, right) => (left ?? 0) - (right ?? 0))).toEqual([
      2, 18, 32, 67, 109, 112, 113, 114,
    ]);

    for (const surah of fullSurahs) {
      expect(getQuranWordMeanings(surah).length, surah.canonicalKey).toBeGreaterThan(0);
    }
  });

  it("aligns every sourced phrase without altering the Quran text", () => {
    for (const surah of fullSurahs) {
      const meanings = getQuranWordMeanings(surah);
      const segments = buildQuranTextSegments(surah.arabicText, meanings);
      const matchedMeanings = segments.flatMap((segment) => segment.meanings ?? []);
      const matchedIds = new Set(matchedMeanings.map((meaning) => meaning.id));

      expect(segments.map((segment) => segment.text).join(""), surah.canonicalKey).toBe(surah.arabicText);
      expect(
        meanings.filter((meaning) => !matchedIds.has(meaning.id)).map((meaning) => meaning.word),
        surah.canonicalKey,
      ).toEqual([]);
      expect(matchedMeanings.length, surah.canonicalKey).toBe(meanings.length);
    }
  });

  it("provides word meanings for Ayat al-Kursi and the last ayas of Al-Baqarah", () => {
    const ayatAlKursi = ALL_AZKAR.find((z) => z.canonicalKey === "quran-002-255")!;
    const lastTwoBaqarah = ALL_AZKAR.find((z) => z.canonicalKey === "quran-002-285-286")!;

    expect(ayatAlKursi).toBeDefined();
    expect(lastTwoBaqarah).toBeDefined();

    const meaningsKursi = getQuranWordMeanings(ayatAlKursi);
    const meaningsBaqarah = getQuranWordMeanings(lastTwoBaqarah);

    expect(getQuranPassageWordMeanings(ayatAlKursi).map((meaning) => meaning.ayahNumber)).toEqual([255, 255, 255]);
    expect(getQuranPassageWordMeanings(lastTwoBaqarah).map((meaning) => meaning.ayahNumber)).toEqual([
      285, 286, 286, 286,
    ]);
    expect(getQuranPassageWordMeanings(fullSurahs.find((surah) => surah.canonicalKey === "quran-112")!)).toEqual(
      getQuranWordMeanings(fullSurahs.find((surah) => surah.canonicalKey === "quran-112")!),
    );

    expect(meaningsKursi.length).toBeGreaterThan(0);
    expect(meaningsBaqarah.length).toBeGreaterThan(0);

    const segmentsKursi = buildQuranTextSegments(ayatAlKursi.arabicText, meaningsKursi);
    expect(segmentsKursi.map((s) => s.text).join("")).toBe(ayatAlKursi.arabicText);

    const segmentsBaqarah = buildQuranTextSegments(lastTwoBaqarah.arabicText, meaningsBaqarah);
    expect(segmentsBaqarah.map((s) => s.text).join("")).toBe(lastTwoBaqarah.arabicText);
  });

  it("keeps the selected Mushaf word's exact marks instead of the normalized glossary key", () => {
    const page = JSON.parse(readFileSync("public/data/mushaf/295.json", "utf8"));
    const canonical = page.find((ayah: { k: string }) => ayah.k === "18:17").w[11][3];
    expect(canonical).toBe("تَّقْرِضُهُمْ");
    const entry = getQuranWordMeaningEntry("18:17", canonical)!;
    expect(entry.word).toBe(canonical);
    expect(entry.explanationArabic).toBe("تَتْرُكُهم وتتجاوَزُهم.");
    // Keep the source identity and source data unchanged for all-meanings views.
    expect(getQuranWordMeanings(fridaySurah).find((item) => item.word === "تَقۡرِضُهُمۡ")?.explanationArabic).toBe(
      entry.explanationArabic,
    );
  });

  it("uses exact passage marks for a tapped flowing-text gloss without altering the passage or source", () => {
    const source = getQuranWordMeanings(fridaySurah).find((item) => item.word === "تَقۡرِضُهُمۡ")!;
    const text = "تَّقْرِضُهُمْ ﴿١٧﴾";
    const segments = buildQuranTextSegments(text, [source]);
    expect(segments.map((segment) => segment.text).join("")).toBe(text);
    expect(segments.flatMap((segment) => segment.meanings ?? [])).toEqual([{ ...source, word: "تَّقْرِضُهُمْ" }]);
    expect(source.word).toBe("تَقۡرِضُهُمۡ");
  });

  it("keeps different explanations for the repeated divorce phrases bound to their exact positions", () => {
    expect(getQuranWordMeaningEntry("2:230", "طَلَّقَهَا", 2)?.explanationArabic).toBe("أي: الطَّلْقَةَ الثالثةَ.");
    expect(getQuranWordMeaningEntry("2:230", "طَلَّقَهَا", 13)?.explanationArabic).toBe("أي: الزوجُ الثاني.");
    const all = getAyahWordMeanings("2:230");
    expect(all.filter((item) => item.word === "فَإِن طَلَّقَهَا")).toHaveLength(2);
    expect(new Set(all.map((item) => item.id)).size).toBe(all.length);
    expect(getQuranWordMeaningEntry("2:230", "different text", 2)).toBeUndefined();
    expect(getQuranWordMeaningEntry("2:230", "فَإِن طَلَّقَهَا")).toBeUndefined();
  });

  it("does not confuse the two normalized bi-ma'ruf occurrences or guess without position", () => {
    const entries = getAyahWordMeanings("65:2");
    expect(getQuranWordMeaningEntry("65:2", "بِمَعْرُوفٍ", 5)?.explanationArabic).toBe(entries[2].explanationArabic);
    expect(getQuranWordMeaningEntry("65:2", "بِمَعْرُوفٍۢ", 8)?.explanationArabic).toBe(entries[4].explanationArabic);
    expect(entries[2].explanationArabic).not.toBe(entries[4].explanationArabic);
  });

  it("preserves exact canonical marks for every available tapped word across all 604 Mushaf pages", async () => {
    const chapters = new Map<number, unknown>();
    for (let surah = 1; surah <= 114; surah++) {
      chapters.set(surah, JSON.parse(readFileSync(`public/data/word-meanings/${surah}.json`, "utf8")));
    }
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => ({
        ok: true,
        json: async () => chapters.get(Number(/\/(\d+)\.json$/.exec(url)?.[1])),
      })),
    );
    try {
      await Promise.all([...chapters.keys()].map(loadSurahWordMeanings));
      let matched = 0;
      let repeated = 0;
      for (let page = 1; page <= 604; page++) {
        const ayahs = JSON.parse(readFileSync(`public/data/mushaf/${page}.json`, "utf8")) as Array<{
          k: string;
          w: Array<[number, number, number, string, string]>;
        }>;
        for (const ayah of ayahs) {
          const definitions = new Set(getAyahWordMeanings(ayah.k).map((item) => item.explanationArabic));
          for (const [position, , isEnd, text] of ayah.w) {
            if (isEnd) continue;
            const entry = getQuranWordMeaningEntry(ayah.k, text, position);
            if (!entry) continue;
            matched++;
            expect(entry.word, `${ayah.k}:${position}`).toBe(text);
            expect(definitions.has(entry.explanationArabic), `${ayah.k}:${position}`).toBe(true);
            if (entry.id.includes(":occurrence:")) repeated++;
          }
        }
      }
      expect(matched).toBeGreaterThan(6000);
      expect(repeated).toBe(20);
      expect(getQuranWordMeaningEntry("65:2", "بِمَعْرُوفٍ")).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("loads the complete Mushaf chapter when only reviewed passages were bundled", async () => {
    const wasAlreadyLoaded = getQuranWordMeaningEntry("2:135", "تَهۡتَدُواْ") !== undefined;
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ "135": { تَهۡتَدُواْ: "تُرشدوا إلى الحق" } }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    try {
      await loadSurahWordMeanings(2);

      expect(fetchMock).toHaveBeenCalledTimes(wasAlreadyLoaded ? 0 : 1);
      expect(getQuranWordMeaningEntry("2:135", "تَهۡتَدُواْ")?.explanationArabic).toBeDefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("lets reviewed glosses win over sourced entries whose Arabic marks differ", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ "255": { سِنَةٞ: "نُعاسٌ." } }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    try {
      await loadSurahWordMeanings(2);
      const entry = getQuranWordMeaningEntry("2:255", "سِنَةٌۭ", 1);
      expect(entry?.explanationArabic).toBe("نعاس، وهو بداية النوم.");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
