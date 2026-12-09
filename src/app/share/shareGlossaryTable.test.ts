import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { SHARE_BRAND_SYMBOL_PATHS } from "./shareBrandSymbol";
import { measureShareGlossaryRows } from "./shareGlossaryTable";
import { layoutAyahCards } from "./ayahShareCard";
import { layoutSharePages, toShareItem } from "./shareLayout";
import { ALL_AZKAR } from "../content/azkar";

function context() {
  return {
    font: "",
    measureText(text: string) {
      const size = Number(this.font.match(/(\d+)px/u)?.[1] ?? 34);
      return {
        width: Array.from(text).length * size * 0.5,
        actualBoundingBoxAscent: size,
        actualBoundingBoxDescent: 8,
      };
    },
  } as CanvasRenderingContext2D;
}

describe("source-bound sharing glossary", () => {
  it("retains the exact existing logo symbol without its square background", () => {
    const svg = readFileSync("public/azkar-icon.svg", "utf8");
    for (const path of SHARE_BRAND_SYMBOL_PATHS) expect(svg).toContain(`d="${path}"`);
  });
  it("splits oversized cells without losing words, definitions or combining marks", () => {
    const entries = [{ word: "يَؤُودُهُ", explanationArabic: "يثقله ويشق عليه. ".repeat(60) }];
    const rows = measureShareGlossaryRows(context(), entries, 34, 160);
    expect(rows.length).toBeGreaterThan(1);
    expect(rows.flatMap((row) => row.cells.wordLines).join("")).toBe(entries[0]!.word);
    expect(rows.flatMap((row) => row.cells.meaningLines).join("")).toBe(entries[0]!.explanationArabic);
    expect(rows.map((row) => row.text).join("")).toBe(`${entries[0]!.word}: ${entries[0]!.explanationArabic}\n`);
    expect(rows.every((row) => row.height <= 160)).toBe(true);
    expect(rows.slice(1).every((row) => row.cells.continuedWordLines?.join("") === entries[0]!.word)).toBe(true);
  });
  it.each(["story", "portrait", "square", "tall"] as const)(
    "repeats headings and complete cells on %s continuations",
    (format) => {
      const entries = Array.from({ length: 12 }, (_, index) => ({
        word: `الكلمة ${index}`,
        explanationArabic: "شرح المعنى كاملاً. ".repeat(8),
      }));
      const pages = layoutAyahCards(context(), {
        text: "قُلْ",
        title: "Ayah",
        verseKey: "112:1",
        format,
        continuation: "Part",
        meanings: { text: "Full accessible text", label: "Full source", sourceLabel: "Short source", entries },
      });
      const rows = pages.flatMap((page) => page.rows).filter((row) => row.glossary && !row.tableHeader);
      expect(rows.flatMap((row) => row.glossary!.wordLines).join("")).toBe(entries.map((entry) => entry.word).join(""));
      expect(rows.flatMap((row) => row.glossary!.meaningLines).join("")).toBe(
        entries.map((entry) => entry.explanationArabic).join(""),
      );
      for (const page of pages.filter((page) => page.rows.some((row) => row.glossary))) {
        expect(page.rows.filter((row) => row.tableHeader)).toHaveLength(1);
        expect(page.rows.some((row) => row.text === "Short source")).toBe(true);
        expect(page.rows.at(-1)!.label).not.toBe(true);
      }
    },
  );
  it("keeps the reviewed collection glossary payload intact across table continuations", () => {
    const item = ALL_AZKAR.map((zikr) => toShareItem(zikr, "ar")).find((item) => item.wordMeanings)!;
    const pages = layoutSharePages(context(), [item], "portrait", { wordMeanings: true }, true);
    const sections = pages
      .flatMap((page) => page.fragments.flatMap((fragment) => fragment.sections))
      .filter((section) => section.key === "wordMeanings");
    expect(sections.length).toBeGreaterThan(0);
    expect(sections.every((section) => section.glossary?.length)).toBe(true);
    expect(sections.flatMap((section) => section.lines).join("")).toBe(item.wordMeanings);
  });
});
