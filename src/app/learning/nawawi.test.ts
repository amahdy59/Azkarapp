import glossary from "./nawawi-glossary.review.json";
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import vocabulary from "./nawawi-vocabulary.review.json";
import commentary from "./nawawi-commentary.review.json";
import edition from "./nawawi.review.json";
import ledger from "../../../docs/agent/reports/PHASE_4B_R2_AUDIO_2026_12_12.json";
import { normalizeLearningState } from "./learningState";

it("retains all numbered source passages and citations from the audited WordPix revision", () => {
  const rows = edition.lessons.map(({ id, number, title, arabic, translation, citation }) => [
    id,
    number,
    title,
    arabic,
    translation,
    citation,
  ]);
  expect(rows).toHaveLength(42);
  expect(createHash("sha256").update(JSON.stringify(rows)).digest("hex")).toBe(
    "9fdd5e44d0f41b5e73883267306c22bf9e5cbcef874e347c784da4722c901ed7",
  );
});
it("maps each voice to its verified Azkar copy", () => {
  expect(edition.base).toBe("https://media.wa-zaker.com/");
  expect(ledger.tracks).toHaveLength(126);
  for (const lesson of edition.lessons)
    for (const [voice, asset] of Object.entries(lesson.audio)) {
      const track = ledger.tracks.find((entry) => entry.id === lesson.id && entry.track === voice);
      expect(track).toMatchObject({
        bytes: asset.bytes,
        sha256: asset.sha256,
      });
      expect(asset.path).toBe(track!.key.replace(/^learning\//, "audio/hadith/"));
    }
});
it("accepts only numbered hadith positions and preserves book positions", () => {
  const position = (unitId: string) => ({ position: { unitId, offset: 0 }, bookmarks: [] });
  expect(normalizeLearningState({ nawawi: position("hadith-42") })).toEqual({ nawawi: position("hadith-42") });
  expect(normalizeLearningState({ nawawi: position("hadith-43"), "al-mukhtar": position("p-2") })).toEqual({
    nawawi: { bookmarks: [] },
    "al-mukhtar": position("p-2"),
  });
});

it("keeps every private timing interval ordered and attached to a whole word in the recording transcript", () => {
  const packs = import.meta.glob<Record<string, number[][]>>("./nawawi-timings/*.json", {
    eager: true,
    import: "default",
  });
  for (const [file, pack] of Object.entries(packs)) {
    const lesson = edition.lessons.find((item) => file.endsWith("/" + item.id + ".json"));
    expect(lesson).toBeDefined();
    for (const [hash, rows] of Object.entries(pack)) {
      const voice = Object.entries(lesson!.audio).find(([, asset]) => asset.sha256 === hash)?.[0];
      expect(voice).toBeDefined();
      const source = voice === "ar" ? lesson!.arabic : lesson!.translation;
      const words = new Set(
        Array.from(source.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu), (m) =>
          [m.index, m.index + m[0].length].join("-"),
        ),
      );
      let previousEnd = 0;
      for (const [start, end, from, to] of rows) {
        expect(start).toBeGreaterThanOrEqual(previousEnd);
        expect(end).toBeGreaterThan(start!);
        expect(words.has([from, to].join("-"))).toBe(true);
        previousEnd = end!;
      }
    }
  }
});

it("keeps the reviewed WordPix vocabulary and the individual commentary links for all 42 entries", () => {
  expect(vocabulary).toHaveLength(42);
  expect(vocabulary.every((lesson) => lesson.length === 5)).toBe(true);
  expect(createHash("sha256").update(JSON.stringify(vocabulary)).digest("hex")).toBe(
    "1cb424be8a5eed5dd92cd3a8c6cc33458c091bb3fca0b27fc3c368ede91f9265",
  );
  expect(new Set(commentary.map((item) => item.url)).size).toBe(42);
  expect(
    commentary.every(
      (item) =>
        item.title.trim() &&
        /^https:\/\/www\.ibnuthaymeen\.com\/lesson\/119\?part=[123]#material-card-\d+$/.test(item.url),
    ),
  ).toBe(true);
});

it("keeps one lecture and numbered English article per lesson", () => {
  expect(new Set(commentary.map((row) => row.video)).size).toBe(42);
  commentary.forEach((row, index) => {
    expect(row.video).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/);
    expect(new URL(row.article).hostname).toBe("hadithcommentary.com");
    expect(new URL(row.article).pathname).toMatch(new RegExp("hadith" + (index + 1) + "(?:[a-z]|/|$)"));
  });
});

it("anchors every displayed glossary entry in its own edition and language", () => {
  expect(glossary).toHaveLength(edition.lessons.length);
  for (const [index, lesson] of edition.lessons.entries()) {
    for (const lang of ["ar", "en"] as const) {
      const passage = lang === "ar" ? lesson.arabic : lesson.translation;
      const entries = glossary[index]![lang];
      for (const { term, definition } of entries) {
        expect(passage).toContain(term);
        expect(definition.trim()).not.toBe("");
      }
      expect(commentary[index]!.explanation[lang].trim()).not.toBe("");
    }
  }
});

it("preserves the 42 source IDs and both complete HadeethEnc explanation fields in lesson order", () => {
  const rows = commentary.map(({ sourceId, explanation }) => [sourceId, explanation.ar, explanation.en]);
  expect(new Set(commentary.map(({ sourceId }) => sourceId)).size).toBe(42);
  expect(createHash("sha256").update(JSON.stringify(rows)).digest("hex")).toBe(
    "8eba20eadccf2629fdb27b6768f014a08affd80fc39e9fce57397388afd96611",
  );
});

it("publisher benefits preserve the imported bilingual source fields", async () => {
  const { default: benefits } = await import("./nawawi-benefits.review.json");
  expect(benefits).toHaveLength(42);
  for (const row of benefits) {
    expect(row.ar).not.toBe("");
    expect(row.en).not.toBe("");
  }
  expect(createHash("sha256").update(JSON.stringify(benefits)).digest("hex")).toBe(
    "645f53feebe9ee14877bd125fc4f7450bbf7901e4d86114a09c003489852e8a7",
  );
});
