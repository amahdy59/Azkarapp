import { describe, it, expect } from "vitest";
import { matchesPrintedPage, parseTajweedPage, parseTajweedPageManifest } from "./tajweedPages";
import { syntheticTajweedPage } from "../../../e2e/helpers/tajweed-page-fixture";
import { tajweedInkFilter, tajweedPalette } from "./tajweedPagePresentation";
describe("optional Tajweed page integrity", () => {
  it("requires the same verse, words, lines, markers, diacritics and glyphs", () => {
    const source = syntheticTajweedPage();
    const printed = [
      {
        k: "2:255",
        w: source.words.map(
          (w) => [w.position, w.line, Number(w.end), w.text, w.code] as [number, number, number, string, string],
        ),
      },
    ];
    expect(matchesPrintedPage(source, printed)).toBe(true);
    for (const change of [
      { verse: "2:254" },
      { position: 2 },
      { line: 2 },
      { end: true },
      { text: "Fixture wordُ" },
      { code: "ﱂ" },
    ]) {
      const other = syntheticTajweedPage();
      Object.assign(other.words[0]!, change);
      expect(matchesPrintedPage(other, printed)).toBe(false);
    }
    expect(matchesPrintedPage(source, [])).toBe(false);
  });
  it("keeps exact source words, glyph codes, positions and independently verified font identity", () => {
    const page = syntheticTajweedPage();
    expect(parseTajweedPage(page, 42)).toBe(page);
    expect(page.words.map((word) => word.code).join("")).toBe("ﱁﱂﱃ");
  });
  it.each([
    { page: 1 },
    { edition: 1 },
    { inkHeightEm: 0 },
    { inkHeightEm: 6 },
    { words: [] },
    { font: { url: "https://other.example/font", bytes: 50, sha256: "a".repeat(64) } },
  ])("rejects wrong edition/metrics/font %j", (edit) => {
    expect(() => parseTajweedPage({ ...syntheticTajweedPage(), ...edit }, 42)).toThrow();
  });
  it.each([
    { key: "2:1:1" },
    { line: 16 },
    { line: 0 },
    { pagePosition: 2 },
    { code: "other" },
    { text: "<script>" },
    { end: "false" },
    { colourGroups: [99] },
    { colourGroups: [6, 6] },
  ])("rejects corrupted word binding %j", (edit) => {
    const page = syntheticTajweedPage();
    Object.assign(page.words[0]!, edit);
    expect(() => parseTajweedPage(page, 42)).toThrow();
  });
  it("requires complete manifest descriptors and truthful withdrawal", () => {
    const manifest = {
      schema: 1,
      generation: "a".repeat(64),
      checkedAt: "2026-12-04T12:00:00Z",
      unavailable: false,
      pages: Array.from({ length: 604 }, (_, i) => ({ page: i + 1, bytes: 10, sha256: "b".repeat(64) })),
    };
    expect(parseTajweedPageManifest(manifest)).toBe(manifest);
    expect(() => parseTajweedPageManifest({ ...manifest, pages: manifest.pages.slice(1) })).toThrow();
    expect(() => parseTajweedPageManifest({ ...manifest, unavailable: true })).toThrow();
    expect(parseTajweedPageManifest({ ...manifest, unavailable: true, pages: [] })).toMatchObject({
      unavailable: true,
    });
  });
  it("selects source palettes independently from CSS-only foreground contrast", () => {
    expect(tajweedPalette("light")).toBe("light");
    for (const theme of ["dark", "midnight", "glass", "oled"] as const) expect(tajweedPalette(theme)).toBe("dark");
    expect(tajweedInkFilter("light")).toBe("brightness(0.6)");
    expect(tajweedInkFilter("dark")).toBe("contrast(0.4) brightness(1.45)");
  });
});
