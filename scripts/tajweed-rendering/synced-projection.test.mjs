import { describe, it, expect } from "vitest";
import { projectSyncedPages } from "./project-synced-pages.mjs";
import { RESOURCE_FILTER } from "./sync-engine.mjs";
function fixture() {
  const owner = {
    record_type: "word",
    id: 1,
    verse_id: 1,
    verse_key: "1:1",
    location: "1:1:1",
    position: 1,
    char_type_name: "word",
  };
  const source = {
    record_type: "mushaf_word",
    id: 1,
    word_id: 1,
    verse_id: 1,
    position_in_verse: 1,
    page_number: 1,
    line_number: 2,
    position_in_page: 1,
    char_type_name: "word",
  };
  const state = {
    schema: 1,
    environment: "production",
    filter: RESOURCE_FILTER,
    token: "private-checkpoint",
    checkedAt: "2026-12-04T12:00:00Z",
    resources: {
      "quran_core:1": {
        sequence: 10,
        rows: [owner, { record_type: "verse", id: 1, verse_key: "1:1", text_uthmani: "بِسْمِ" }],
      },
      "mushafs:4": { sequence: 11, rows: [{ ...source, mushaf_id: 4, text: "بِسْمِ" }] },
      "mushafs:19": {
        sequence: 12,
        rows: [
          {
            record_type: "mushaf",
            id: 19,
            pages_count: 604,
            lines_per_page: 15,
            qirat: { name: "Hafs" },
            default_font_name: "v4-tajweed",
          },
          { ...source, mushaf_id: 19, text: "ﱁ ﱂ" },
        ],
      },
    },
  };
  return {
    state,
    fonts: [
      {
        page: 1,
        sha256: "a".repeat(64),
        bytes: 500,
        inkHeightEm: 2.1,
        cmapRanges: [[0xfc41, 0xfc42]],
        groups: { 64577: [5], 64578: [2] },
      },
    ],
  };
}
describe("source-specific V4 page projection", () => {
  it("keeps source Unicode, glyph separation and word identities exactly; excludes private tokens", () => {
    const { state, fonts } = fixture();
    const result = projectSyncedPages(state, fonts, false);
    expect(result.pages[0].value.words[0]).toMatchObject({ text: "بِسْمِ", code: "ﱁ ﱂ", key: "1:1:1", line: 2 });
    expect(result.pages[0].value.words[0].colourGroups).toEqual([2, 5]);
    expect(result.pages[0].json).not.toContain(state.token);
    expect(result.pages[0].value.font.url).toContain("quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p1.woff2");
    expect(result.pages[0].sha256).toMatch(/^[a-f0-9]{64}$/);
  });
  it("withholds the edition when any required resource is withdrawn", () => {
    for (const key of ["quran_core:1", "mushafs:4", "mushafs:19"]) {
      const { state, fonts } = fixture();
      delete state.resources[key];
      expect(projectSyncedPages(state, fonts, false)).toMatchObject({ unavailable: true, pages: [] });
    }
  });
  it("never treats a partial source as a complete edition", () => {
    const { state, fonts } = fixture();
    expect(() => projectSyncedPages(state, fonts)).toThrow("QF_INCOMPLETE_EDITION");
  });
  it.each([
    { word_id: 2 },
    { verse_id: 2 },
    { position_in_verse: 2 },
    { line_number: 0 },
    { line_number: 16 },
    { page_number: 605 },
    { page_number: 1.5 },
    { char_type_name: "end" },
    { text: "untrusted script" },
    { position_in_page: 2 },
  ])("rejects incompatible layout %j", (edit) => {
    const { state, fonts } = fixture();
    Object.assign(state.resources["mushafs:19"].rows[1], edit);
    expect(() => projectSyncedPages(state, fonts, false)).toThrow(/^QF_/);
  });
  it("rejects unknown font identity, edition and riwayah", () => {
    const { state, fonts } = fixture();
    expect(() => projectSyncedPages(state, [], false)).toThrow("QF_FONT_IDENTITY_MISSING");
    state.resources["mushafs:19"].rows[0].qirat.name = "Warsh";
    expect(() => projectSyncedPages(state, fonts, false)).toThrow("QF_WRONG_EDITION");
  });
  it("withholds new glyphs absent from the verified font, and unsupported source-colour classes", () => {
    const { state, fonts } = fixture();
    state.resources["mushafs:19"].rows[1].text = "ﲉ";
    expect(() => projectSyncedPages(state, fonts, false)).toThrow("QF_SOURCE_GLYPH_UNSUPPORTED");
    state.resources["mushafs:19"].rows[1].text = "ﱁ";
    fonts[0].groups["64577"] = [99];
    expect(() => projectSyncedPages(state, fonts, false)).toThrow("QF_SOURCE_COLOUR_UNSUPPORTED");
  });
});
