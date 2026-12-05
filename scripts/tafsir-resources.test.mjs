import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { digest, projectChapter } from "./prepare-tafsir-resources.mjs";

describe("attributed concise tafsir source fidelity", () => {
  it("preserves every source string, footnote, ayah and source id across all 114 chapters", async () => {
    const root = "docs/external-sources/tafsir-muyassar";
    const evidence = JSON.parse(await readFile(`${root}/evidence.json`, "utf8"));
    const bytes = await readFile(`${root}/${evidence.releaseId}/manifest.json`);
    expect(digest(bytes)).toBe(evidence.manifestSha256);
    const manifest = JSON.parse(bytes);
    expect(manifest.chapters).toHaveLength(114);
    expect(manifest.source).toEqual(evidence.source);
    let firstId = 1;
    const keys = new Set();
    for (const d of manifest.chapters) {
      const archived = gunzipSync(await readFile(`${root}/${manifest.releaseId}/source/${d.surah}.json.gz`));
      const compressed = await readFile(`${root}/${manifest.releaseId}/${d.path}`);
      expect(digest(archived)).toBe(evidence.observations[d.surah - 1].sourceSha256);
      expect(digest(compressed)).toBe(d.sha256);
      expect(compressed.length).toBe(d.bytes);
      const decoded = gunzipSync(compressed);
      expect(decoded.length).toBe(d.decodedBytes);
      const chapter = JSON.parse(decoded);
      expect(chapter.source).toEqual(manifest.source);
      expect(chapter.releaseId).toBe(manifest.releaseId);
      const expected = projectChapter(JSON.parse(archived), d.surah, d.count, firstId);
      expect(chapter.entries).toEqual(expected);
      expect(digest(JSON.stringify(expected))).toBe(evidence.observations[d.surah - 1].entriesSha256);
      for (const row of expected) keys.add(row[0]);
      firstId += d.count;
    }
    expect(firstId - 1).toBe(6236);
    expect(keys.size).toBe(6236);
    expect(keys.has("9:0")).toBe(false);
    expect(keys.has("1:1") && keys.has("27:30") && keys.has("114:6")).toBe(true);
  });

  it("rejects missing, duplicate, substituted, empty, malformed or marked-up entries", () => {
    const entry = {
      id: "1",
      sura: "1",
      aya: "1",
      translation: "unchanged source fixture",
      footnotes: null,
      arabic_text: "source fixture",
    };
    expect(projectChapter({ result: [entry] }, 1, 1, 1)[0][2]).toBe(entry.translation);
    for (const patch of [
      { sura: "2" },
      { aya: "0" },
      { id: "2" },
      { translation: "" },
      { translation: "<script>bad</script>" },
      { footnotes: {} },
    ]) {
      expect(() => projectChapter({ result: [{ ...entry, ...patch }] }, 1, 1, 1)).toThrow();
    }
    expect(() => projectChapter({ result: [] }, 1, 1, 1)).toThrow();
    expect(() => projectChapter({ result: [entry, entry] }, 1, 2, 1)).toThrow();
  });
});
