import { describe, it, expect } from "vitest";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { canonicalIndex, projectPage, comparePage, previewWords, ROOT, sha } from "./prepare.mjs";
import { validatePage, semanticGroups, selectedText, resourceNames } from "./model.mjs";
const local = () =>
  canonicalIndex([
    [
      1,
      [
        {
          k: "1:1",
          w: [
            [1, 2, 0, "بِسْمِ", "ﱁ"],
            [2, 2, 1, "١", "ﱂ"],
          ],
        },
      ],
    ],
  ]);
const response = () => [
  {
    verses: [
      {
        verse_key: "1:1",
        words: [
          { position: 1, page_number: 1, line_number: 2, char_type_name: "word", text_uthmani: "بِسْمِ", code_v2: "ﱁ" },
          { position: 2, page_number: 1, line_number: 2, char_type_name: "end", text_uthmani: "١", code_v2: "ﱂ" },
        ],
      },
    ],
  },
];
describe("isolated rendering identity", () => {
  it("retains exact semantic word, multiple glyphs and line changes", () => {
    const r = response();
    r[0].verses[0].words[0].code_v2 = "ﱁ ﱂ";
    r[0].verses[0].words[0].line_number = 3;
    const words = projectPage(1, r, local());
    expect(words[0].text).toBe("بِسْمِ");
    expect(words[0].code).toBe("ﱁﱂ");
    expect(comparePage(1, words, local())).toMatchObject({ lineChanges: 1, glyphChanges: 1, multipleGlyphWords: 1 });
  });
  it.each(["semantic", "duplicate", "missing", "line", "glyph", "end"])("rejects %s corruption", (kind) => {
    const r = response(),
      w = r[0].verses[0].words[0];
    if (kind === "semantic") w.text_uthmani = "بسم";
    if (kind === "duplicate") r[0].verses[0].words.push(w);
    if (kind === "missing") w.position = 3;
    if (kind === "line") w.line_number = 16;
    if (kind === "glyph") w.code_v2 = "ب";
    if (kind === "end") w.char_type_name = "end";
    expect(() => projectPage(1, r, local())).toThrow();
  });
  it("rejects duplicate canonical identities and missing editions", () => {
    expect(() =>
      canonicalIndex([
        [
          1,
          [
            {
              k: "1:1",
              w: [
                [1, 1, 0, "a"],
                [1, 1, 0, "a"],
              ],
            },
          ],
        ],
      ]),
    ).toThrow();
    expect(() => projectPage(1, [{}], local())).toThrow();
    expect(() => validatePage({ page: 1, v2: [], v4: [] }, 1)).toThrow();
  });
  it("reads independent preview line, location and glyphs", () => {
    expect(previewWords('<div data-line="2"><span data-location="1:1:1"><a>ﱁﱂ</a></span></div>')).toEqual([
      { key: "1:1:1", line: 2, code: "ﱁﱂ" },
    ]);
  });
  it("keeps private glyphs out of semantic grouping/copy and scopes saved assets", () => {
    const w = projectPage(1, response(), local());
    expect(selectedText(w, "1:1:1")).toBe("بِسْمِ");
    expect(semanticGroups(w)).toEqual([{ verse: "1:1", words: ["بِسْمِ", "١"] }]);
    expect(() => selectedText(w, "1:2:1")).toThrow();
    expect(resourceNames(42, "svg", "dark")).toEqual(["p42.json", "p42-v2.woff2", "p42-svgDark.woff2"]);
    expect(resourceNames(42, "unicode", "light")).toHaveLength(2);
  });
  it("keeps the experiment outside production imports and public routes", async () => {
    const files = ["src/app/App.tsx", "vite.config.ts", "src/app/content/qcfMushaf.ts"];
    for (const file of files) {
      const text = await readFile(path.join(ROOT, file), "utf8");
      expect(text).not.toContain("tajweed-rendering/");
      expect(text).not.toContain("4317");
    }
    const server = await readFile(path.join(ROOT, "scripts/tajweed-rendering/server.mjs"), "utf8");
    expect(server).toContain('"127.0.0.1"');
    expect(server).not.toContain("req.url.slice");
    expect(sha("test")).toHaveLength(64);
  });
});
