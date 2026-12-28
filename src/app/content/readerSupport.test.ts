import { describe, expect, it } from "vitest";
import { COMPREHENSIVE_DUAS } from "./comprehensiveDuas";
import { getReaderSupport, splitReaderBenefit } from "./readerSupport";

describe("reader support presentation", () => {
  it("separates the existing definitions from the reported dua without rewriting them", () => {
    const zikr = COMPREHENSIVE_DUAS.find((item) => item.id === "friday-dua-02")!;
    const support = getReaderSupport(zikr, "ar");
    expect(support.benefit).toBe("سيد الاستغفار");
    expect(support.meanings.map(({ word, explanationArabic }) => [word, explanationArabic])).toEqual([
      ["عهدك", "الالتزام بتوحيد الله وطاعته."],
      ["أبوء", "أُقر وأعترف."],
      ["ما استطعت", "بحسب قدرتي البشرية مع الاعتراف بالتقصير."],
    ]);
    expect(getReaderSupport(zikr, "en").benefit).toBe(zikr.benefit);
  });

  it("preserves prose and bullets that are not explicit word/definition pairs", () => {
    const text = "Benefit: context.\n• A complete supporting sentence.\n• Incomplete:\n• : definition\nMore support.";
    expect(splitReaderBenefit(text)).toEqual({ benefit: text, meanings: [] });
  });

  it("keeps the rest of a definition containing a colon and supports CRLF", () => {
    expect(splitReaderBenefit("Support\r\n• Word: first: second")).toEqual({
      benefit: "Support",
      meanings: [{ id: "benefit-word-1", word: "Word", explanationArabic: "first: second" }],
    });
  });

  it("has source-bound English translations for every authored comprehensive-dua definition", () => {
    let count = 0;
    for (const zikr of COMPREHENSIVE_DUAS) {
      const arabic = getReaderSupport(zikr, "ar");
      const english = getReaderSupport(zikr, "en");
      expect(english.meanings).toHaveLength(arabic.meanings.length);
      for (const meaning of english.meanings) {
        expect(meaning.wordEnglish).toBeTruthy();
        expect(meaning.explanationEnglish).toBeTruthy();
        expect(`${meaning.wordEnglish} ${meaning.explanationEnglish}`).not.toMatch(/[\u0600-\u06ff]/u);
        count++;
      }
    }
    expect(count).toBe(119);
  });

  it("does not reuse a translation if its Arabic source definition changes", () => {
    const zikr = COMPREHENSIVE_DUAS.find((item) => item.id === "friday-dua-02")!;
    expect(getReaderSupport({ ...zikr, benefitArabic: "• عهدك: changed source" }, "en").meanings).toEqual([]);
  });
});
