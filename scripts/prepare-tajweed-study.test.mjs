import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { hash, projectStudyAyah } from "./prepare-tajweed-study.mjs";

const defs = { "fixture.1": { scope: "across-words" }, "qalqalah-kubra.1": { scope: "within-word" } };
const words = [
  { position: 1, text: "one" },
  { position: 2, text: "two" },
];
describe("accepted exact-word Tajweed projection", () => {
  it("projects a relative focus only when selected and prerequisite context words are exact", () => {
    const result = projectStudyAyah("one two", words, [[0, 7, 0, 4, 7]], ["fixture.1"], defs, "1:1");
    expect(result).toEqual([
      {
        position: 2,
        wordSha256: hash("two"),
        rules: [
          {
            id: "fixture.1",
            focus: [0, 3],
            context: [
              [1, hash("one")],
              [2, hash("two")],
            ],
            condition: "join",
            ayn: false,
          },
        ],
      },
    ]);
    expect(
      projectStudyAyah(
        "one two",
        [{ position: 1, text: "ONE" }, words[1]],
        [[0, 7, 0, 4, 7]],
        ["fixture.1"],
        defs,
        "1:1",
      ),
    ).toEqual([]);
  });
  it("withholds changed token counts, selected text, combining marks and crossing focus", () => {
    expect(projectStudyAyah("one two", [words[0]], [[0, 3, 0]], ["fixture.1"], defs, "1:1")).toEqual([]);
    expect(
      projectStudyAyah("one two", [words[0], { position: 2, text: "TWO" }], [[4, 7, 0]], ["fixture.1"], defs, "1:1"),
    ).toEqual([]);
    const source = String.fromCodePoint(0x61, 0x301);
    expect(
      projectStudyAyah(
        source,
        [{ position: 1, text: String.fromCodePoint(0xe1) }],
        [[0, 2, 0]],
        ["fixture.1"],
        defs,
        "1:1",
      ),
    ).toEqual([]);
    expect(projectStudyAyah("one two", words, [[0, 7, 0]], ["fixture.1"], defs, "1:1")).toEqual([]);
  });
  it("applies the accepted qaf exclusion and never turns partial or missing definitions into a ruling", () => {
    expect(projectStudyAyah("one", [words[0]], [[0, 3, 0]], ["qalqalah-kubra.1"], defs, "42:2")).toEqual([]);
    expect(projectStudyAyah("one", [words[0]], [[0, 3, 0]], ["absent.1"], defs, "1:1")).toEqual([]);
  });
  it("rejects malformed focus and non-contiguous word identities", () => {
    expect(() => projectStudyAyah("one two", words, [[0, 7, 0, 4, 8]], ["fixture.1"], defs, "1:1")).toThrow(
      "Invalid source focus",
    );
    expect(() => projectStudyAyah("one", [{ position: 2, text: "one" }], [], [], defs, "1:1")).toThrow(
      "Invalid local word identity",
    );
  });
  it("validates every published focus/context anchor against unchanged local Quran words and accepted source IDs", async () => {
    const root = "docs/external-sources/tajweed-study";
    const evidence = JSON.parse(await readFile(`${root}/activation.json`, "utf8"));
    const bytes = await readFile(`${root}/${evidence.release}/manifest.json`);
    expect(hash(bytes)).toBe(evidence.manifestSha256);
    const manifest = JSON.parse(bytes);
    expect(manifest.chapters).toHaveLength(114);
    const local = new Map();
    const pages = [];
    for (let page = 1; page <= 604; page++) {
      const bytes = await readFile(`public/data/mushaf/${page}.json`);
      pages.push([page, hash(bytes)]);
      for (const verse of JSON.parse(bytes)) {
        const words = local.get(verse.k) ?? new Map();
        for (const tuple of verse.w) if (tuple[2] === 0) words.set(tuple[0], tuple[3]);
        local.set(verse.k, words);
      }
    }
    expect(hash(JSON.stringify(pages))).toBe(evidence.localPageHashesSha256);
    const reviewed = JSON.parse(
      await readFile("docs/external-sources/tajweed-phase2/primary-rule-review-2026-12-04.json", "utf8"),
    );
    let words = 0;
    let rules = 0;
    for (const d of manifest.chapters) {
      const compressed = await readFile(`${root}/${manifest.release}/${d.path}`);
      expect(hash(compressed)).toBe(d.sha256);
      const decoded = gunzipSync(compressed);
      expect(decoded.length).toBe(d.decodedBytes);
      const chapter = JSON.parse(decoded);
      expect(chapter.release).toBe(evidence.release);
      for (const [id, definition] of Object.entries(chapter.definitions)) {
        const source = reviewed.ruleReviews.find((rule) => rule.ruleId === id);
        expect(source.sourceAssessment).toBe("principle-compared");
        expect(definition.ar).toBe(source.hukumLabelAr);
        expect(definition.explanationAr).toBe(source.ruleLabelAr);
        expect(definition.sourceStatus).toBe(source.upstreamStatus);
        expect(definition.sourceNeedsReview).toBe(source.upstreamNeedsReview);
      }
      for (const [key, rows] of Object.entries(chapter.ayahs))
        for (const row of rows) {
          const word = local.get(key).get(row.position);
          expect(hash(word)).toBe(row.wordSha256);
          words++;
          for (const rule of row.rules) {
            rules++;
            expect(rule.focus[0]).toBeGreaterThanOrEqual(0);
            expect(rule.focus[1]).toBeGreaterThan(rule.focus[0]);
            expect(rule.focus[1]).toBeLessThanOrEqual(Array.from(word).length);
            expect(Object.hasOwn(chapter.definitions, rule.id)).toBe(true);
            expect(key === "42:2" && rule.id === "qalqalah-kubra.1").toBe(false);
            expect(rule.context.every(([position, sha]) => hash(local.get(key).get(position)) === sha)).toBe(true);
          }
        }
    }
    expect(words).toBe(evidence.words);
    expect(rules).toBe(evidence.occurrences);
  });
});
