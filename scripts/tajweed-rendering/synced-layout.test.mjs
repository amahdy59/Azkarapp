import { describe, it, expect } from "vitest";
import { auditSnapshots } from "./audit-synced-layout.mjs";
function fixture() {
  const envelope = (group, id, records) => ({
    resource_group: group,
    resource_id: id,
    schema_version: 1,
    sync_sequence: 5,
    records,
  });
  const core = envelope("quran_core", 1, [
    { record_type: "word", id: 1, verse_id: 1, position: 1, location: "1:1:1", char_type_name: "word" },
  ]);
  const unicode = envelope("mushafs", 4, [
    { record_type: "mushaf_word", mushaf_id: 4, word_id: 1, char_type_name: "word", text: "بِسْمِ" },
  ]);
  const metadata = { record_type: "mushaf", id: 19, pages_count: 604, lines_per_page: 15, qirat: { name: "Hafs" } };
  const word = {
    record_type: "mushaf_word",
    mushaf_id: 19,
    word_id: 1,
    position_in_verse: 1,
    verse_id: 1,
    char_type_name: "word",
    line_number: 2,
    page_number: 1,
    text: "ﱁ",
  };
  const layout = envelope("mushafs", 19, [metadata, word]);
  const local = new Map([["1:1:1", { text: "بِسْمِ", code: "ﱁ", line: 2, page: 1, end: false }]]);
  return { core, unicode, layout, local, word };
}
const run = (f) => auditSnapshots(f.core, f.unicode, f.layout, f.local, { complete: false });
describe("authenticated exact layout comparison", () => {
  it("preserves canonical identities and records source comparison without activating sync", () => {
    const r = run(fixture());
    expect(r.wordsAndMarkers).toBe(1);
    expect(r.mismatchCounts).toEqual({ semantic: 0, page: 0, line: 0, glyph: 0, marker: 0 });
    expect(r.ongoingSyncVerified).toBe(false);
  });
  it("records text, page, line and glyph disagreements without normalizing or rewriting", () => {
    const f = fixture();
    f.unicode.records[0].text = "بسم";
    f.word.text = "ﱂ";
    f.word.line_number = 3;
    f.word.page_number = 2;
    expect(run(f).mismatchCounts).toEqual({ semantic: 1, page: 1, line: 1, glyph: 1, marker: 0 });
    expect(f.local.get("1:1:1").text).toBe("بِسْمِ");
  });
  it("rejects mixed source checkpoints", () => {
    const f = fixture();
    f.layout.sync_sequence = 6;
    expect(() => run(f)).toThrow("SNAPSHOT_SEQUENCE_MISMATCH");
  });
  it("rejects an incomplete production corpus", () => {
    const f = fixture();
    expect(() => auditSnapshots(f.core, f.unicode, f.layout, f.local)).toThrow("INCOMPLETE_CANONICAL_CORE");
  });
  it.each(["duplicate", "missing", "wrong-position", "wrong-riwayah", "source-type"])(
    "rejects %s identity failure",
    (kind) => {
      const f = fixture();
      if (kind === "duplicate") f.layout.records.push(f.word);
      if (kind === "missing") f.word.word_id = 2;
      if (kind === "wrong-position") f.word.position_in_verse = 2;
      if (kind === "wrong-riwayah") f.layout.records[0].qirat.name = "Warsh";
      if (kind === "source-type") f.word.char_type_name = "end";
      expect(() => run(f)).toThrow();
    },
  );
});
