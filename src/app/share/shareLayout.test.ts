import { describe, expect, it } from "vitest";
import { ALL_AZKAR } from "../content/azkar";
import { getLocalizedSourceReference, getLocalizedZikrBenefit } from "../content/localizedZikr";
import {
  getShareText,
  toShareItem,
  getShareUrl,
  layoutSharePages,
  shareGeometry,
  wrapBalancedShareText,
  wrapShareText,
  SHARE_DIMENSIONS,
  getShareSections,
  defaultShareAppearance,
  getShareRepetitionLabel,
  measureShareSection,
  SHARE_COMPACT,
  shareDisplayDigits,
  formatShareNumber,
  measureShareCitation,
  getShareSectionFont,
  type ShareFormat,
} from "./shareLayout";

it("measures and exports reviewed Quran passages in the regular Quran face", () => {
  const zikr = ALL_AZKAR.find((item) => item.id === "m-hm-75")!;
  const item = toShareItem(zikr, "ar");
  const section = getShareSections(item)[0]!;
  expect(section.quranText).toBe(true);
  expect(section.text).toBe(zikr.arabicText);
  expect(getShareSectionFont(section, 64)).toBe('400 64px "Amiri Quran", "IBM Plex Sans Arabic", serif');
  const ctx = context();
  measureShareSection(ctx, section, true, 848);
  expect(ctx.font).toContain('400 64px "Amiri Quran"');
});

function context() {
  // A conservative font-dependent measure; browser tests verify actual glyph bounds.
  return {
    font: "",
    measureText(text: string) {
      const size = Number(this.font.match(/(\d+)px/u)?.[1] ?? 52);
      return { width: Array.from(text).length * size * 0.55 };
    },
  } as CanvasRenderingContext2D;
}
describe("complete share layouts", () => {
  it.each(["ar", "en"] as const)("ends narration continuations on complete sentences in %s", (language) => {
    const sentence = language === "ar" ? "هذه جملة كاملة تنتهي هنا. " : "This is a complete sentence that ends here. ";
    const text = sentence.repeat(65);
    const pages = layoutSharePages(
      context(),
      [
        {
          id: "sentences",
          arabicText: text,
          textDirection: language === "ar" ? "rtl" : "ltr",
          language,
          hideRepetition: true,
        },
      ],
      "square",
    );
    expect(pages.length).toBeGreaterThan(1);
    const fragments = pages.flatMap((page) => page.fragments);
    expect(
      fragments
        .flatMap((fragment) => fragment.sections)
        .map((section) => section.text)
        .join(""),
    ).toBe(text);
    for (const fragment of fragments) expect(fragment.sections.at(-1)!.text.trim()).toMatch(/\.$/u);
    expect(fragments[0]!.part).toBe(1);
    expect(fragments[0]!.parts).toBe(fragments.length);
  });
  it("continues Quran glyphs with exact semantic source slices", () => {
    const word = "اللَّهُمَّ ";
    const text = word.repeat(200);
    const sourceOffsets = Array.from(
      { length: 401 },
      (_, index) => Math.floor(index / 2) * word.length + (index % 2 ? word.length - 1 : 0),
    );
    const pages = layoutSharePages(
      context(),
      [
        {
          id: "quran",
          arabicText: text,
          quranText: true,
          hideRepetition: true,
          quranRendering: { text: "A ".repeat(200), fontFamily: "qcf-v2-page-23", sourceOffsets },
        },
      ],
      "square",
      {},
      true,
    );
    expect(pages.length).toBeGreaterThan(1);
    const sections = pages.flatMap((page) => page.fragments.flatMap((fragment) => fragment.sections));
    expect(sections.map((section) => section.text).join("")).toBe(text);
    expect(sections.flatMap((section) => section.lines).join("")).toBe("A ".repeat(200));
    expect(sections.every((section) => section.quranRendering?.fontFamily === "qcf-v2-page-23")).toBe(true);
  });
  it("reserves actual diacritic height before advancing a row", () => {
    const ctx = context();
    ctx.measureText = () => ({ width: 120, actualBoundingBoxAscent: 90, actualBoundingBoxDescent: 22 }) as TextMetrics;
    const section = measureShareSection(ctx, { key: "arabic", text: "رَبِّ", direction: "rtl" }, false, 848);
    expect(section.lineHeight).toBe(120);
    expect(section.height).toBe(120);
    expect(SHARE_COMPACT.sectionGap).toBe(40);
  });
  it("uses Arabic-Indic display digits without changing reviewed lines or URLs", () => {
    expect(shareDisplayDigits("0123456789 · ۰۱۲۳۴۵۶۷۸۹ · ٠١٢٣٤٥٦٧٨٩")).toBe("٠١٢٣٤٥٦٧٨٩ · ٠١٢٣٤٥٦٧٨٩ · ٠١٢٣٤٥٦٧٨٩");
    expect(formatShareNumber(13)).toBe("١٣");
    expect(getShareRepetitionLabel(100, "en")).toContain("100");
    expect(formatShareNumber(13, "en")).toBe("13");
    expect(shareDisplayDigits("٠١٢٣ · ۰۱۲۳ · 0123", "en")).toBe("0123 · 0123 · 0123");
    const item = {
      id: "digits",
      arabicText: "سبحان الله",
      sourceReference: "مسلم 2088/4؛ حصن المسلم 77",
      repetitionCount: 100,
    };
    const fragment = layoutSharePages(context(), [item], "story")[0]!.fragments[0]!;
    expect(fragment.citation!.lines.join("")).toBe("مسلم 2088/4");
    expect(fragment.citation!.text).toBe(item.sourceReference);
    expect(getShareText([item], "ar", {}, "ذكر", "https://example.com/1")).toContain("https://example.com/1");
  });
  it("summarizes the first source to at most two lines and makes attribution optional", () => {
    const sourceReference = "اسم مصدر طويل ".repeat(60) + " 2088؛ مرجع آخر 77";
    const ctx = context();
    const measured = measureShareCitation(ctx, { key: "source", text: sourceReference, direction: "rtl" }, false, 400);
    expect(measured.lines).toHaveLength(2);
    expect(measured.displayText).toContain("…");
    expect(measured.displayText).toContain("2088");
    expect(measured.text).toBe(sourceReference);
    for (const line of measured.lines)
      expect(ctx.measureText(shareDisplayDigits(line.trim())).width).toBeLessThanOrEqual(400);
    const item = { id: "source-choice", arabicText: "سبحان الله", sourceReference };
    for (const single of [false, true]) {
      const shown = layoutSharePages(context(), [item], "story", {}, single)[0]!.fragments[0]!;
      const hidden = layoutSharePages(context(), [item], "story", { source: false }, single)[0]!.fragments[0]!;
      expect(shown.citation!.lines.length).toBeLessThanOrEqual(2);
      expect(hidden.citation).toBeUndefined();
      expect(hidden.height).toBeLessThan(shown.height);
      expect(hidden.sections[0]!.text).toBe(item.arabicText);
    }
    expect(getShareText([item], "ar", {}, "ذكر")).toContain(sourceReference);
    expect(getShareText([item], "ar", { source: false }, "ذكر")).not.toContain(sourceReference);
  });
  it("packs four sourced short items at the original reading size with inline metadata", () => {
    const items = Array.from({ length: 8 }, (_, index) => ({
      id: String(index),
      arabicText: "سُبْحَانَ اللَّهِ",
      sourceReference: "مسلم ١",
      repetitionCount: 100,
    }));
    const pages = layoutSharePages(context(), items, "story");
    expect(pages.map((page) => page.fragments.length)).toEqual([4, 4]);
    for (const fragment of pages.flatMap((page) => page.fragments)) {
      expect(fragment.sections[0]!.fontSize).toBe(52);
      expect(fragment.metadataWidth).toBeGreaterThan(0);
      expect(fragment.metadataHeight).toBeGreaterThanOrEqual(fragment.citation!.height);
      expect(fragment.citation!.height).toBe(fragment.citation!.lines.length * fragment.citation!.lineHeight);
      expect(fragment.height).toBeLessThan(
        layoutSharePages(context(), [fragment.item], "story", {}, true)[0]!.fragments[0]!.height,
      );
    }
    expect(shareGeometry("story", false, false, true).top).toBeGreaterThan(shareGeometry("story").top);
  });
  it("uses the approved readable fallback only when needed, preserving every character", () => {
    const short = { id: "short", arabicText: "سبحان الله" };
    const dense = { id: "dense", arabicText: "سبحان الله ".repeat(10) };
    const shortSection = layoutSharePages(context(), [short], "square", {}, true)[0]!.fragments[0]!.sections[0]!;
    const denseSection = layoutSharePages(context(), [dense], "square", {}, true)[0]!.fragments[0]!.sections[0]!;
    expect(shortSection.fontSize).toBe(64);
    expect(denseSection.fontSize).toBe(52);
    expect(denseSection.lines.join("")).toBe(dense.arabicText);
  });
  it("keeps a trailing source number attached to its reference without changing the citation", () => {
    const citation = "أحمد ٤/٣٣٧؛ الترمذي ٥/٤٦٥؛ حصن المسلم ٨٧.";
    const ctx = {
      font: "",
      measureText: (text: string) => ({ width: Array.from(text).length * 10 }),
    } as CanvasRenderingContext2D;
    const section = measureShareSection(ctx, { key: "source", text: citation, direction: "rtl" }, true, 350);
    expect(section.lines.join("")).toBe(citation);
    expect(section.lines.at(-1)!.trim()).toBe("حصن المسلم ٨٧.");
  });
  it("distinguishes optional English translation from reviewed Arabic word meanings", () => {
    const zikr = ALL_AZKAR.find((item) => item.canonicalKey === "quran-112")!;
    expect(zikr).toBeDefined();
    const before = JSON.stringify(zikr);
    const arabic = toShareItem(zikr, "ar");
    expect(arabic.wordMeanings).toContain("الميسر في غريب القرآن");
    expect(getShareSections(arabic, {})).not.toContainEqual(expect.objectContaining({ key: "wordMeanings" }));
    const sections = getShareSections(arabic, { meaning: true, wordMeanings: true });
    expect(sections).toContainEqual({ key: "translation", direction: "ltr", text: zikr.translation });
    expect(sections).toContainEqual({ key: "wordMeanings", direction: "rtl", text: arabic.wordMeanings });
    const text = getShareText([arabic], "ar", { meaning: true, wordMeanings: true }, "ذكر");
    expect(text).toContain("الترجمة الإنجليزية");
    expect(text).toContain("معاني الكلمات");
    const english = toShareItem(zikr, "en");
    expect(english.wordMeanings).toBeUndefined();
    expect(
      getShareSections({ ...english, wordMeanings: arabic.wordMeanings }, { wordMeanings: true }).some(
        (section) => section.key === "wordMeanings",
      ),
    ).toBe(false);
    expect(JSON.stringify(zikr)).toBe(before);
    const layout = layoutSharePages(context(), [arabic], "tall", { wordMeanings: true }, true)[0]!;
    expect(layout.fragments[0]!.sections.find((section) => section.key === "wordMeanings")!.lines.join("")).toBe(
      arabic.wordMeanings,
    );
  });
  it("uses ivory daylight default, dark emerald alternative, midnight sleep, and natural repetition labels", () => {
    expect(defaultShareAppearance("morning", "midnight")).toBe("ivory");
    expect(defaultShareAppearance("evening")).toBe("emerald");
    expect(defaultShareAppearance("before_sleep")).toBe("midnight");
    expect(defaultShareAppearance(undefined, "light")).toBe("ivory");
    expect(defaultShareAppearance(undefined, "midnight")).toBe("emerald");
    expect(getShareRepetitionLabel(1, "ar")).toBe("مرة واحدة");
    expect(getShareRepetitionLabel(2, "ar")).toBe("مرتان");
    expect(getShareRepetitionLabel(3, "ar")).toBe("٣ مرات");
    expect(getShareRepetitionLabel(100, "ar")).toBe("١٠٠ مرة");
  });
  it("measures the complete title inside its panel before the pill and body", () => {
    const title = "عنوان الذكر ".repeat(18);
    const item = { id: "titled", title, arabicText: "سبحان الله", sourceReference: "Reviewed source" };
    const titled = layoutSharePages(context(), [item], "tall", {}, true)[0]!.fragments[0]!;
    const untitled = layoutSharePages(context(), [{ ...item, title: undefined }], "tall", {}, true)[0]!.fragments[0]!;
    expect(titled.heading!.lines.length).toBeGreaterThan(1);
    expect(titled.heading!.lines.join("")).toBe(title);
    expect(titled.height - untitled.height).toBe(titled.heading!.height);
    expect(titled.heading!.fontSize).toBe(36);
  });
  it("preserves whitespace and Arabic combining marks byte-for-byte", () => {
    const text = "  اللَّهُمَّ  اغْفِرْ\nلَنَا\r\n" + "اللَّهُمَّ".repeat(12);
    const lines = wrapShareText(text, (value) => [...value].length * 15, 140);
    expect(lines.join("")).toBe(text);
    expect(lines.some((line) => /^\p{Mark}/u.test(line))).toBe(false);
  });
  for (const format of Object.keys(SHARE_DIMENSIONS) as ShareFormat[]) {
    it(`preserves every reviewed item across measured cards in ${format}`, () => {
      let fit = 0;
      for (const zikr of ALL_AZKAR.filter((item) => !item.isCollectionIntroduction)) {
        const item = toShareItem(zikr, "ar", "https://example.com/Azkarapp/");
        const original = JSON.stringify(zikr);
        const geometry = shareGeometry(format);
        const pages = layoutSharePages(context(), [item], format, { benefit: true });
        const fragments = pages.flatMap((page) => page.fragments);
        const arabicSections = fragments
          .flatMap((fragment) => fragment.sections)
          .filter((section) => section.key === "arabic");
        for (const fragment of fragments) {
          expect(fragment.height).toBeLessThanOrEqual(geometry.bottom - geometry.top);
          expect(fragment.citation?.text).toBe(item.sourceReference);
          if (fragment.citation) expect(fragment.citation.lines.length).toBeLessThanOrEqual(2);
          if (!item.reminder) {
            for (const arabic of arabicSections) {
              expect(arabic.direction).toBe("rtl");
              expect(arabic.fontSize).toBeGreaterThanOrEqual(52);
            }
          } else {
            expect(fragment.sections.some((section) => section.key === "arabic")).toBe(false);
          }
        }
        expect(arabicSections.map((section) => section.text).join("")).toBe(item.reminder ? "" : zikr.arabicText);
        expect(arabicSections.flatMap((section) => section.lines).join("")).toBe(item.reminder ? "" : zikr.arabicText);
        const benefit = fragments
          .flatMap((fragment) => fragment.sections)
          .filter((section) => section.key === "benefit")
          .map((section) => section.text)
          .join("");
        expect(benefit).toBe(getLocalizedZikrBenefit(zikr, "ar") ?? "");
        fit++;
        expect(JSON.stringify(zikr)).toBe(original);
      }
      expect(fit).toBeGreaterThan(0);
    });
    it(`continues every selected section in ${format} without losing any characters`, () => {
      const item = {
        id: "long",
        arabicText: "اللَّهُمَّ اغفر لنا ".repeat(80),
        translation: "A reviewed English meaning. ".repeat(200),
        transliteration: "Allahumma ".repeat(100),
        benefit: "Reviewed benefit ".repeat(40),
        sourceReference: "Reviewed source ".repeat(15),
        repetitionCount: 3,
      };
      const options = { meaning: true, pronunciation: true, benefit: true };
      const pages = layoutSharePages(context(), [item], format, options, true);
      expect(pages.length).toBeGreaterThan(1);
      const fragments = pages.flatMap((page) => page.fragments);
      for (const [key, value] of Object.entries({
        arabic: item.arabicText,
        translation: item.translation,
        transliteration: item.transliteration,
        benefit: item.benefit,
      })) {
        expect(
          fragments
            .flatMap((fragment) => fragment.sections)
            .filter((section) => section.key === key)
            .map((section) => section.text)
            .join(""),
        ).toBe(value);
      }
      fragments.forEach((fragment, index) => {
        expect(fragment.part).toBe(index + 1);
        expect(fragment.parts).toBe(pages.length);
        expect(fragment.citation?.text).toBe(item.sourceReference);
        expect(fragment.height).toBeLessThanOrEqual(
          shareGeometry(format, false, true).bottom - shareGeometry(format, false, true).top,
        );
      });
      const text = getShareText([item], "en", options, "Zikr");
      for (const value of [item.arabicText, item.translation, item.transliteration, item.benefit, item.sourceReference])
        expect(text).toContain(value);
    });
  }
  it("moves whole blocks between cards while preserving order and count", () => {
    const items = Array.from({ length: 12 }, (_, index) => ({
      id: String(index),
      arabicText: "اللهم اغفر لنا ".repeat(8),
      repetitionCount: 3,
      sourceReference: "صحيح مسلم ١",
    }));
    const pages = layoutSharePages(context(), items, "story");
    expect(pages.length).toBeGreaterThan(1);
    expect(pages.flatMap((page) => page.fragments.map((part) => part.item.id))).toEqual(items.map((item) => item.id));
    for (const page of pages) {
      expect(page.fragments.length).toBeLessThanOrEqual(4);
      expect(
        page.fragments.reduce((sum, part) => sum + part.height, 0) +
          (page.fragments.length - 1) * SHARE_COMPACT.panelGap,
      ).toBeLessThanOrEqual(shareGeometry("story").bottom - shareGeometry("story").top);
      for (const part of page.fragments) {
        expect(part.parts).toBe(1);
        expect(part.sections[0]!.text).toBe(part.item.arabicText);
        expect(part.item.repetitionCount).toBe(3);
      }
    }
  });
  it("keeps each long-surah reminder separate and reserves QR clearance", () => {
    const reminder = toShareItem(
      ALL_AZKAR.find((item) => item.id === "s-hm-110b")!,
      "en",
      "https://example.com/",
    );
    const ordinary = { id: "ordinary", arabicText: "سبحان الله" };
    const pages = layoutSharePages(context(), [ordinary, reminder, ordinary], "tall");
    expect(pages).toHaveLength(3);
    expect(pages[1]!.fragments[0]!.item.reminder).toBe(true);
    for (const format of Object.keys(SHARE_DIMENSIONS) as ShareFormat[]) {
      const geometry = shareGeometry(format, true);
      expect(geometry.bottom).toBeLessThanOrEqual(shareGeometry(format).bottom);
      expect(geometry.bottom).toBeLessThan(geometry.footer - 100);
    }
  });
  it("shares reviewed multi-page surahs as sourced reminders in both languages", () => {
    const longSurahs = ALL_AZKAR.filter((zikr) => (zikr.mushafPages?.length ?? 0) > 1);
    expect(longSurahs.some((zikr) => zikr.id === "s-hm-110b")).toBe(true);
    expect(longSurahs.some((zikr) => zikr.id === "s-hm-110a")).toBe(true);
    for (const language of ["ar", "en"] as const)
      for (const zikr of longSurahs) {
        const item = toShareItem(zikr, language, "https://example.com/Azkarapp/");
        expect(item.arabicText).toBe("");
        expect(item.translation).toBeUndefined();
        expect(item.transliteration).toBeUndefined();
        expect(item.readingUrl).toBe(`https://example.com/Azkarapp/#/quran/${zikr.mushafPages![0]!.page}`);
        const text = getShareText([item], language, { meaning: true, pronunciation: true }, "Reminder");
        expect(text).toContain(item.title!);
        expect(text).toContain(getLocalizedZikrBenefit(zikr, language));
        expect(text).toContain(getLocalizedSourceReference(zikr, language));
        expect(text).toContain(item.readingUrl!);
        expect(text).not.toContain(zikr.arabicText.slice(0, 40));
      }
  });
  it("links to an exact one-based reader route under the Pages base", () => {
    expect(
      getShareUrl("after_prayer", 3, "https://example.com/Azkarapp/", { routineMode: "complete", prayer: "fajr" }),
    ).toBe("https://example.com/Azkarapp/#/azkar/after-prayer/4?mode=complete&prayer=fajr");
    expect(getShareUrl("morning", 3, "https://example.com/Azkarapp/")).toBe(
      "https://example.com/Azkarapp/#/azkar/morning/4",
    );
    expect(getShareUrl("before_sleep", undefined, "https://example.com/Azkarapp/")).toBe(
      "https://example.com/Azkarapp/#/azkar/before-sleep",
    );
  });
  it("includes exact sources and prescribed count in text sharing", () => {
    const text = getShareText(
      [{ id: "one", arabicText: "سُبْحَانَ اللَّهِ", sourceReference: "صحيح مسلم ١", repetitionCount: 100 }],
      "ar",
      {},
      "ذكر",
      "https://example.com/#/azkar/morning/1",
    );
    expect(text).toContain("١٠٠");
    expect(text).toContain("صحيح مسلم ١");
    expect(text).toContain("سُبْحَانَ اللَّهِ");
    expect(text).toContain("#/azkar/morning/1");
  });
});

it("includes an identical reading/source link only once in complete share text", () => {
  const url = "https://quran.com/2/255";
  const value = getShareText([{ id: "verse", arabicText: "نص", readingUrl: url }], "en", {}, "Reading", url);
  expect(value.split(url)).toHaveLength(2);
});

it.each(["story", "portrait", "square", "tall"] as const)(
  "keeps large bilingual %s exports complete within their measured reading area",
  (format) => {
    const item = {
      id: "bilingual-readable",
      arabicText: "رَبِّ اغْفِرْ لِي ".repeat(65),
      translation: "Complete English wording stays readable. ".repeat(65),
      sourceReference: "Reviewed source 123",
      hideRepetition: true,
    };
    const pages = layoutSharePages(context(), [item], format, { meaning: true, qr: true }, true);
    expect(pages.length).toBeGreaterThan(1);
    const fragments = pages.flatMap((page) => page.fragments);
    for (const [key, original] of [
      ["arabic", item.arabicText],
      ["translation", item.translation],
    ]) {
      const sections = fragments.flatMap((fragment) => fragment.sections).filter((section) => section.key === key);
      expect(sections.map((section) => section.text).join("")).toBe(original);
      if (key === "translation") expect(sections.every((section) => section.fontSize >= 40)).toBe(true);
    }
    const geometry = shareGeometry(format, true, true);
    expect((1080 - geometry.textWidth) / 2).toBe(104);
    for (const fragment of fragments) {
      expect(fragment.height).toBeLessThanOrEqual(geometry.bottom - geometry.top);
      expect(fragment.citation?.text).toBe(item.sourceReference);
    }
  },
);

it("reserves Story chrome space without using chat geometry", () => {
  for (const single of [true, false]) {
    const story = shareGeometry("story", true, single);
    expect(story.top).toBeGreaterThanOrEqual(312);
    expect(story.bottom).toBeLessThanOrEqual(1500);
    expect(story.footer).toBeLessThanOrEqual(1700);
    expect(shareGeometry("tall", true, single).top).toBeLessThan(story.top);
  }
});

it("balances multi-line short blocks without dropping characters or breaking verse endings", () => {
  const quote = '" مَنْ قَرَأَ بِالْآيَتَيْنِ مِنْ آخِرِ سُورَةِ الْبَقَرَةِ فِي لَيْلَةٍ كَفَتَاهُ " .';
  const lines = wrapBalancedShareText(quote, (value) => [...value].length * 22, 760);
  expect(lines.join("")).toBe(quote);
  expect(lines.length).toBeGreaterThanOrEqual(2);
  // Final line should stay substantial instead of isolating a single tiny punctuation/short word alone.
  expect(lines.at(-1)!.trim().length).toBeGreaterThan(8);
});

it("keeps item attribution separate from arabicText while including it in measured height and copy text", () => {
  const attrItem = {
    id: "h17-sample",
    attribution: "قال رسول الله صلى الله عليه وسلم:",
    arabicText: "مَنْ قَرَأَ بِالْآيَتَيْنِ مِنْ آخِرِ سُورَةِ الْبَقَرَةِ",
    hideRepetition: true,
  };
  const page = layoutSharePages(context(), [attrItem], "portrait", {}, true)[0]!;
  expect(page.fragments[0]!.attribution?.text).toBe(attrItem.attribution);
  expect(page.fragments[0]!.attribution?.fontSize).toBe(36);
  const plain = getShareText([attrItem], "ar", {}, "تذكير");
  expect(plain).toContain(`${attrItem.attribution}\n${attrItem.arabicText}`);
});
