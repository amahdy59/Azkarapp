// Application-private projection of an authenticated, refreshed Content Sync copy.
// Never write the output to public/, source control, a dataset or a public bucket.
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateState } from "./sync-engine.mjs";
import { FULL_OUT, fontUrl } from "./confirm-edition.mjs";
import { signManifest } from "./sign-manifest.mjs";
import fontMetadataTrust from "../../docs/external-sources/QF_V4_FONT_METADATA_2026_12_04.json" with { type: "json" };
const hash = (value) => createHash("sha256").update(value).digest("hex");
export function projectSyncedPages(state, fonts, complete = true) {
  validateState(state);
  const core = state.resources["quran_core:1"],
    unicode = state.resources["mushafs:4"],
    layout = state.resources["mushafs:19"];
  if (!core || !unicode || !layout) return { unavailable: true, checkedAt: state.checkedAt, pages: [] };
  const metadata = layout.rows.filter((r) => r.record_type === "mushaf");
  if (
    metadata.length !== 1 ||
    metadata[0].id !== 19 ||
    metadata[0].pages_count !== 604 ||
    metadata[0].lines_per_page !== 15 ||
    metadata[0].qirat?.name !== "Hafs" ||
    metadata[0].default_font_name !== "v4-tajweed"
  )
    throw Error("QF_WRONG_EDITION");
  const words = new Map(core.rows.filter((r) => r.record_type === "word").map((r) => [r.id, r]));
  const texts = new Map(unicode.rows.filter((r) => r.record_type === "mushaf_word").map((r) => [r.word_id, r]));
  const verses = new Map(core.rows.filter((r) => r.record_type === "verse").map((r) => [r.id, r]));
  const verseTexts = new Map([...verses.values()].map((verse) => [verse.verse_key, verse.text_uthmani]));
  const verseWords = new Map();
  for (const word of words.values())
    if (word.char_type_name === "word") {
      const text = texts.get(word.id)?.text;
      if (typeof text !== "string" || !text.trim()) throw Error("QF_SOURCE_VERSE_INVALID");
      if (!verseWords.has(word.verse_key)) verseWords.set(word.verse_key, []);
      verseWords.get(word.verse_key).push({ position: word.position, text });
    }
  for (const list of verseWords.values()) list.sort((a, b) => a.position - b.position);
  const positioned = layout.rows.filter((r) => r.record_type === "mushaf_word");
  if (complete && (words.size !== 83665 || texts.size !== 83665 || positioned.length !== 83665 || verses.size !== 6236))
    throw Error("QF_INCOMPLETE_EDITION");
  const pages = new Map(),
    seen = new Set(),
    positions = new Set();
  for (const source of positioned) {
    const owner = words.get(source.word_id),
      text = texts.get(source.word_id),
      verse = verses.get(source.verse_id);
    const page = source.page_number;
    if (
      !owner ||
      !text ||
      !verse ||
      source.mushaf_id !== 19 ||
      text.mushaf_id !== 4 ||
      seen.has(owner.location) ||
      source.verse_id !== owner.verse_id ||
      text.verse_id !== owner.verse_id ||
      owner.verse_key !== verse.verse_key ||
      owner.position !== source.position_in_verse ||
      owner.position !== text.position_in_verse ||
      owner.location !== `${verse.verse_key}:${owner.position}` ||
      !["word", "end"].includes(owner.char_type_name) ||
      owner.char_type_name !== source.char_type_name ||
      owner.char_type_name !== text.char_type_name ||
      !Number.isInteger(page) ||
      page < 1 ||
      page > 604 ||
      !Number.isInteger(source.line_number) ||
      source.line_number < 1 ||
      source.line_number > 15 ||
      !Number.isInteger(source.position_in_page) ||
      source.position_in_page < 1 ||
      typeof text.text !== "string" ||
      !text.text.trim() ||
      typeof source.text !== "string" ||
      !/^[\uF000-\uFDFF ]+$/u.test(source.text)
    )
      throw Error("QF_WORD_BINDING_INVALID");
    const slot = `${page}:${source.position_in_page}`;
    if (positions.has(slot)) throw Error("QF_DUPLICATE_PAGE_POSITION");
    positions.add(slot);
    seen.add(owner.location);
    if (!pages.has(page)) pages.set(page, []);
    pages.get(page).push({
      key: owner.location,
      verse: verse.verse_key,
      position: owner.position,
      page,
      line: source.line_number,
      end: owner.char_type_name === "end",
      text: text.text,
      // Keep source glyph strings verbatim, including intentional separation.
      code: source.text,
      pagePosition: source.position_in_page,
    });
  }
  if (seen.size !== words.size || seen.size !== texts.size || (complete && pages.size !== 604))
    throw Error("QF_INCOMPLETE_EDITION");
  const projected = [...pages]
    .sort(([a], [b]) => a - b)
    .map(([page, rows]) => {
      rows.sort((a, b) => a.pagePosition - b.pagePosition);
      if (rows.some((r, i) => r.pagePosition !== i + 1 || (i > 0 && r.line < rows[i - 1].line)))
        throw Error("QF_PAGE_ORDER_INVALID");
      const font = fonts.find((r) => r.page === page);
      if (
        !font ||
        !/^[a-f0-9]{64}$/.test(font.sha256) ||
        !Number.isInteger(font.bytes) ||
        font.bytes < 48 ||
        font.bytes > 500000
      )
        throw Error("QF_FONT_IDENTITY_MISSING");
      if (
        !Number.isFinite(font.inkHeightEm) ||
        font.inkHeightEm <= 0 ||
        font.inkHeightEm > 5 ||
        !Array.isArray(font.cmapRanges) ||
        !font.groups
      )
        throw Error("QF_FONT_METADATA_MISSING");
      for (const word of rows) {
        const groups = new Set();
        for (const point of word.code.replaceAll(" ", "")) {
          const cp = point.codePointAt(0);
          if (!font.cmapRanges.some(([start, end]) => cp >= start && cp <= end))
            throw Error("QF_SOURCE_GLYPH_UNSUPPORTED");
          for (const group of font.groups[String(cp)] ?? []) {
            if (![1, 2, 3, 4, 5, 6, 7, 8, 9, 15].includes(group)) throw Error("QF_SOURCE_COLOUR_UNSUPPORTED");
            groups.add(group);
          }
        }
        word.colourGroups = word.end ? [] : [...groups].sort((a, b) => a - b);
      }
      const value = {
        schema: 1,
        edition: 19,
        page,
        words: rows,
        ayahWords: Object.fromEntries(
          [...new Set(rows.map((word) => word.verse))].map((key) => [key, verseWords.get(key)]),
        ),
        ayahTexts: Object.fromEntries(
          [...new Set(rows.map((word) => word.verse))].map((key) => {
            const text = verseTexts.get(key);
            if (typeof text !== "string" || !text.trim() || text.length > 20000 || /[<>\uF000-\uFDFF]/u.test(text))
              throw Error("QF_SOURCE_VERSE_INVALID");
            return [key, text];
          }),
        ),
        inkHeightEm: font.inkHeightEm,
        font: { url: fontUrl(page), sha256: font.sha256, bytes: font.bytes },
      };
      const json = JSON.stringify(value);
      return { page, value, json, sha256: hash(json), bytes: Buffer.byteLength(json) };
    });
  return { unavailable: false, checkedAt: state.checkedAt, words: seen.size, pages: projected };
}
export async function preparePrivatePages(env = process.env) {
  const state = JSON.parse(await readFile(path.join(FULL_OUT, "private-sync/state.json"), "utf8"));
  const metadata = await readFile(path.join(FULL_OUT, "private-font-metadata.json"));
  if (metadata.length !== fontMetadataTrust.bytes || hash(metadata) !== fontMetadataTrust.sha256)
    throw Error("QF_FONT_METADATA_UNTRUSTED");
  const fonts = JSON.parse(metadata.toString("utf8")).fontIdentities;
  const result = projectSyncedPages(state, fonts);
  const out = path.join(FULL_OUT, "private-pages");
  await mkdir(out, { recursive: true });
  const descriptors = result.pages.map(({ page, sha256, bytes }) => ({ page, sha256, bytes }));
  const pointer = {
    schema: 1,
    unavailable: result.unavailable,
    checkedAt: result.checkedAt,
    generation: hash(JSON.stringify(descriptors)),
    pages: descriptors,
  };
  const generation = path.join(out, pointer.generation);
  await mkdir(generation, { recursive: true });
  for (const page of result.pages) await writeFile(path.join(generation, `${page.page}.json`), page.json);
  // Research consumers still use the previous complete static sample projection.
  // The app gateway always reads the immutable generation named by its pointer.
  await writeFile(path.join(out, "current.pending.json"), JSON.stringify(signManifest(pointer, env)));
  await rename(path.join(out, "current.pending.json"), path.join(out, "current.json"));
  const summary = {
    checkedAt: result.checkedAt,
    unavailable: result.unavailable,
    pages: result.pages.length,
    words: result.words,
    totalBytes: result.pages.reduce((sum, r) => sum + r.bytes, 0),
    source: "Authenticated production Content Sync, source-specific V4/Uthmani mapping; existing V2 data unchanged",
    publication: "private local output only; no runtime activation or backend deployment",
  };
  await writeFile(path.join(FULL_OUT, "synced-projection-verification.json"), JSON.stringify(summary, null, 2) + "\n");
  return summary;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(await preparePrivatePages(), null, 2));
  } catch (error) {
    console.error(/^QF_[A-Z_0-9]+$/.test(error.message) ? error.message : "QF_PROJECTION_FAILED");
    process.exitCode = 2;
  }
}
