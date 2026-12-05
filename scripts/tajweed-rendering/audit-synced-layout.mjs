import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { ROOT, canonicalIndex } from "./prepare.mjs";
import { FULL_OUT } from "./confirm-edition.mjs";
import { validateSnapshot } from "./verify-content-sync.mjs";
export function auditSnapshots(core, unicode, layout, local, { complete = true } = {}) {
  validateSnapshot(core, "quran_core", 1);
  validateSnapshot(unicode, "mushafs", 4);
  validateSnapshot(layout, "mushafs", 19);
  if (new Set([core.sync_sequence, unicode.sync_sequence, layout.sync_sequence]).size !== 1)
    throw Error("SNAPSHOT_SEQUENCE_MISMATCH");
  const counts = {};
  for (const r of core.records) counts[r.record_type] = (counts[r.record_type] || 0) + 1;
  if (complete && (counts.chapter !== 114 || counts.verse !== 6236 || counts.word !== 83665))
    throw Error("INCOMPLETE_CANONICAL_CORE");
  const coreWords = new Map(),
    sourceTexts = new Map(),
    seen = new Set(),
    pageWords = new Map();
  for (const w of core.records.filter((r) => r.record_type === "word")) {
    if (coreWords.has(w.id) || typeof w.location !== "string") throw Error("INVALID_CORE_IDENTITY");
    coreWords.set(w.id, w);
  }
  for (const w of unicode.records.filter((r) => r.record_type === "mushaf_word")) {
    if (w.mushaf_id !== 4 || sourceTexts.has(w.word_id) || typeof w.text !== "string")
      throw Error("INVALID_UNICODE_IDENTITY");
    sourceTexts.set(w.word_id, w);
  }
  const metadata = layout.records.filter((r) => r.record_type === "mushaf");
  if (
    metadata.length !== 1 ||
    metadata[0].id !== 19 ||
    metadata[0].pages_count !== 604 ||
    metadata[0].lines_per_page !== 15 ||
    metadata[0].qirat?.name !== "Hafs"
  )
    throw Error("WRONG_EDITION");
  const mismatch = { semantic: [], page: [], line: [], glyph: [], marker: [] },
    disputed = [];
  for (const w of layout.records.filter((r) => r.record_type === "mushaf_word")) {
    const owner = coreWords.get(w.word_id),
      text = sourceTexts.get(w.word_id),
      key = owner?.location,
      current = local.get(key);
    if (
      !current ||
      !text ||
      seen.has(key) ||
      w.mushaf_id !== 19 ||
      w.position_in_verse !== owner.position ||
      w.verse_id !== owner.verse_id ||
      !Number.isInteger(w.line_number) ||
      w.line_number < 1 ||
      w.line_number > 15 ||
      typeof w.text !== "string" ||
      !w.text.trim()
    )
      throw Error("INVALID_POSITIONED_WORD");
    if (w.char_type_name !== owner.char_type_name || text.char_type_name !== owner.char_type_name)
      throw Error("SOURCE_CHARACTER_TYPE_MISMATCH");
    seen.add(key);
    pageWords.set(w.page_number, (pageWords.get(w.page_number) || 0) + 1);
    if (text.text !== current.text) mismatch.semantic.push(key);
    if (w.page_number !== current.page) mismatch.page.push(key);
    if (w.line_number !== current.line) mismatch.line.push(key);
    if (w.text.replaceAll(" ", "") !== current.code?.replaceAll(" ", "")) mismatch.glyph.push(key);
    if ((w.char_type_name === "end") !== current.end) mismatch.marker.push(key);
    if (["18:1:12", "41:5:8", "41:5:18"].includes(key))
      disputed.push({
        key,
        page: w.page_number,
        syncedLine: w.line_number,
        currentLine: current.line,
        endMarker: current.end,
      });
  }
  if (seen.size !== local.size || seen.size !== coreWords.size || seen.size !== sourceTexts.size)
    throw Error("INCOMPLETE_WORD_COVERAGE");
  if (
    complete &&
    (pageWords.size !== 604 || [...pageWords.keys()].some((p) => !Number.isInteger(p) || p < 1 || p > 604))
  )
    throw Error("INCOMPLETE_PAGE_COVERAGE");
  return {
    date: "2026-12-04",
    scope: "Exact authenticated source engineering comparison; not religious ruling certification or deployed sync",
    syncSequence: core.sync_sequence,
    canonicalCounts: counts,
    wordsAndMarkers: seen.size,
    pages: pageWords.size,
    mismatchCounts: Object.fromEntries(Object.entries(mismatch).map(([k, v]) => [k, v.length])),
    mismatchKeys: mismatch,
    disputedSourceLines: disputed,
    allCanonicalIdentitiesPresent: true,
    ongoingSyncVerified: false,
  };
}
export async function auditSyncedLayout() {
  const read = async (name) => JSON.parse(await readFile(path.join(FULL_OUT, `authenticated/${name}.json`), "utf8"));
  const [core, unicode, layout] = await Promise.all([read("quran_core-1"), read("mushafs-4"), read("mushafs-19")]);
  const pages = await Promise.all(
    Array.from({ length: 604 }, async (_, i) => [
      i + 1,
      JSON.parse(await readFile(path.join(ROOT, `public/data/mushaf/${i + 1}.json`), "utf8")),
    ]),
  );
  const local = canonicalIndex(pages);
  const result = auditSnapshots(core, unicode, layout, local);
  result.canonicalSha256 = createHash("sha256")
    .update(JSON.stringify([...local.values()]))
    .digest("hex");
  await writeFile(path.join(FULL_OUT, "authenticated-layout-audit.json"), JSON.stringify(result, null, 2));
  return result;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const r = await auditSyncedLayout();
    console.log(JSON.stringify({ ...r, mismatchKeys: undefined }, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
