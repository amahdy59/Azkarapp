import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import tafsirCheck from "../../../docs/agent/handoffs/parallel-2026-12-27/C/source-reviews/5B/tafsir-source-check.json";
import { expect, it } from "vitest";
import accepted from "../../../docs/agent/handoffs/parallel-2026-12-27/C/source-reviews/5B/occurrences.json";
import { QURAN_WORD_QUIZ_DECK, getDailyQuranWordQuestion } from "../content/quranWordQuiz";
import { DAILY_AYAH_PACK_ID, dailyAyahIdentity, dailyAyahTarget, resolveDailyAyah } from "./dailyLearningAyah";
import { shiftProgressDayKey } from "../progress";

it("binds every full canonical ayah, exact word position and both unchanged reviewed meanings", () => {
  expect(accepted.items).toHaveLength(30);
  expect(createHash("sha256").update(readFileSync("src/app/content/quranWordQuiz.data.json")).digest("hex")).toBe(
    accepted.quizDeckSha256,
  );
  for (const row of accepted.items) {
    const q = QURAN_WORD_QUIZ_DECK.find((item) => item.verseKey === row.verseKey)!;
    const page = readFileSync(`public/data/mushaf/${row.page}.json`);
    const surah = row.verseKey.split(":")[0]!;
    const definitions = readFileSync(`public/data/word-meanings/${surah}.json`);
    expect(createHash("sha256").update(page).digest("hex")).toBe(row.canonicalPageSha256);
    expect(createHash("sha256").update(definitions).digest("hex")).toBe(row.glossChapterSha256);
    const verse = JSON.parse(page.toString("utf8")).find((item: { k: string }) => item.k === row.verseKey);
    const words = verse.w.filter((word: unknown[]) => !word[2]);
    expect(words.map((word: unknown[]) => word[3]).join(" ")).toBe(row.ayahText);
    expect(words.filter((word: unknown[]) => word[3] === row.canonicalWord)).toHaveLength(1);
    expect(words.find((word: unknown[]) => word[0] === row.wordPosition)[3]).toBe(row.canonicalWord);
    expect(q.options[0]).toEqual(row.meaning);
    expect(JSON.parse(definitions.toString("utf8"))[row.verseKey.split(":")[1]!][row.sourceWord]).toBe(row.meaning.ar);
  }
});

it("selects the same exact occurrence as the Home quiz throughout all 30 local days", () => {
  for (let index = 0; index < 30; index++) {
    const now = new Date(2026, 11, 27 + index, 12);
    const target = dailyAyahTarget(now)!;
    const day = shiftProgressDayKey("2026-12-27", index);
    const q = getDailyQuranWordQuestion(day).question;
    expect(target.day).toBe(day);
    expect(resolveDailyAyah(target)).toMatchObject(q);
    expect(target.page).toBe(q.page);
    expect(target.verseKey).toBe(q.verseKey);
    expect(target.packId).toBe(DAILY_AYAH_PACK_ID);
  }
});

it("never reanchors invalid page, stale edition, word revision or malformed day", () => {
  const target = dailyAyahTarget(new Date(2026, 11, 27))!;
  for (const change of [
    { page: 603 },
    { packId: "pending" },
    { verseKey: "113:4" },
    { revision: "stale" },
    { day: "not-a-day" },
  ])
    expect(resolveDailyAyah({ ...target, ...change })).toBeUndefined();
  expect(dailyAyahTarget(new Date("invalid"))).toBeNull();
});

it("resets visit identity by day even when a deck cycle returns to the same word", () => {
  const first = dailyAyahTarget(new Date(2026, 11, 27))!;
  const next = dailyAyahTarget(new Date(2027, 0, 26))!;
  expect(first.verseKey).toBe(next.verseKey);
  expect(dailyAyahIdentity(first)).not.toBe(dailyAyahIdentity(next));
  expect(resolveDailyAyah(first)?.wordPosition).toBe(3);
});

it("retains complete attributed Arabic Tafsir and footnotes for every selected ayah", () => {
  const root = `docs/external-sources/tafsir-muyassar/${tafsirCheck.releaseId}`;
  const manifest = readFileSync(`${root}/manifest.json`);
  expect(createHash("sha256").update(manifest).digest("hex")).toBe(tafsirCheck.manifestSha256);
  let count = 0;
  for (const chapter of tafsirCheck.chapters) {
    const bytes = readFileSync(`${root}/${chapter.surah}.json.gz`);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(chapter.deliverySha256);
    const projected = JSON.parse(gunzipSync(bytes).toString());
    const source = JSON.parse(gunzipSync(readFileSync(`${root}/source/${chapter.surah}.json.gz`)).toString());
    for (const row of accepted.items.filter((item) => Number(item.verseKey.split(":")[0]) === chapter.surah)) {
      const original = source.result.find(
        (item: { aya: string }) => Number(item.aya) === Number(row.verseKey.split(":")[1]),
      );
      const entry = projected.entries.find((item: string[]) => item[0] === row.verseKey);
      expect(entry[1]).toBe(original.id);
      expect(entry[2]).toBe(original.translation);
      expect(entry[3]).toBe(original.footnotes);
      count++;
    }
  }
  expect(count).toBe(30);
});
