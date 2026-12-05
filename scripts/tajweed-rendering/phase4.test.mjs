import { describe, it, expect } from "vitest";
import { Buffer } from "node:buffer";
import { fontUrl, validateWoff2 } from "./confirm-edition.mjs";
import {
  COLOUR_KEY,
  GROUNDS,
  contrast,
  adjustColour,
  proposePalette,
  proposeCompletePalette,
  proposalCss,
} from "./palette.mjs";
describe("Phase 4 preparation", () => {
  it.each([0, -1, 605, 1.5, "1"])("rejects invalid page %s", (page) => expect(() => fontUrl(page)).toThrow());
  it("pins a single documented provider and page format", () => {
    expect(fontUrl(1)).toBe("https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p1.woff2");
    expect(fontUrl(604)).toContain("p604.woff2");
  });
  it("rejects truncated, HTML, zero-table and oversized font containers", () => {
    for (const bytes of [Buffer.alloc(0), Buffer.from("<html>error</html>"), Buffer.alloc(500001)])
      expect(() => validateWoff2(bytes)).toThrow();
    const bytes = Buffer.alloc(48);
    bytes.writeUInt32BE(0x774f4632, 0);
    bytes.writeUInt32BE(48, 8);
    expect(() => validateWoff2(bytes)).toThrow();
    bytes.writeUInt16BE(1, 12);
    expect(validateWoff2(bytes)).toBe(bytes);
    bytes.writeUInt32BE(49, 8);
    expect(() => validateWoff2(bytes)).toThrow();
  });
  it("implements WCAG relative luminance reference endpoints", () => {
    expect(contrast("#000000", "#FFFFFF")).toBe(21);
    expect(contrast("#123456", "#123456")).toBe(1);
    expect(contrast("#000000", "#777777")).toBeCloseTo(4.6895, 4);
  });
  it.each(Object.keys(GROUNDS))(
    "proposes all eight documented colour groups with normal-text contrast in %s",
    (theme) => {
      const rows = proposePalette(theme);
      expect(rows).toHaveLength(8);
      expect(new Set(rows.map((r) => r.index)).size).toBe(8);
      for (const row of rows) {
        expect(row.ratio).toBeGreaterThanOrEqual(4.6);
        expect(contrast(row.adjusted, GROUNDS[theme])).toBe(row.ratio);
        const source = COLOUR_KEY.find((r) => r.index === row.index);
        expect(row.original).toBe(source[theme === "light" ? "light" : "dark"]);
      }
      const css = proposalCss("lab-42-colrv1", theme);
      expect(css).toContain("override-colors:");
      expect(css).toContain(`font-palette:--phase4-${theme}-lab-42-colrv1`);
      expect(css).not.toContain("src:");
    },
  );
  it("keeps sufficient colours unchanged and rejects malformed CSS inputs", () => {
    expect(adjustColour("#000000", "#FFFFFF")).toBe("#000000");
    expect(() => proposePalette("glass")).toThrow();
    expect(() => proposalCss('lab-42-colrv1"}body{color:red', "light")).toThrow();
    expect(() => adjustColour("#fff", "#FFFFFF")).toThrow();
    expect(() => adjustColour("#000000", "#FFFFFF", 3)).toThrow();
    expect(() => adjustColour("#000000", "#777777", 21)).toThrow();
  });
  it.each(Object.keys(GROUNDS))(
    "covers every ordinary ink layer without relabelling marker decoration in %s",
    (theme) => {
      const rows = proposeCompletePalette(theme);
      expect(rows.map((r) => r.index).sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 15]);
      for (const row of rows) expect(contrast(row.adjusted, GROUNDS[theme])).toBeGreaterThanOrEqual(4.5);
      const numeral = rows.find((r) => r.index === 13);
      expect(contrast(numeral.adjusted, theme === "light" ? "#D8E9D8" : "#2E544F")).toBeGreaterThanOrEqual(4.5);
      expect(COLOUR_KEY).toHaveLength(8);
    },
  );
});
