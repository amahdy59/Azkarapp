import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { applyMeaningCorrections } from "./quran-word-meaning-review.mjs";
import { auditWordMeanings, invalidMarkClusters, parseIndependentRecords } from "./audit-quran-word-meanings.mjs";

describe("complete Quran word-meaning source audit", () => {
  it("pins real QCF v2 test fonts so source screenshots do not depend on a remote CDN", () => {
    const manifest = JSON.parse(readFileSync("e2e/fixtures/fonts/manifest.json", "utf8"));
    for (const font of manifest.fonts) {
      const bytes = readFileSync(`e2e/fixtures/fonts/p${font.page}.woff2`);
      expect(bytes.subarray(0, 4).toString()).toBe("wOF2");
      expect(bytes.length).toBe(font.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(font.sha256);
    }
  });
  it("compares every public/bundled gloss and occurrence against archived source and canonical words", async () => {
    const audit = await auditWordMeanings();
    expect(audit.summary.surahs).toBe(114);
    expect(audit.summary.canonicalAyahs).toBe(6236);
    expect(audit.summary.publicGlosses).toBe(11380);
    expect(audit.summary.bundledGlosses).toBe(435);
    expect(audit.summary.corrections).toBe(63);
    expect(audit.summary.markedDefinitionRepairs).toBe(35);
    expect(audit.summary.exactIndependentMarkedDefinitions).toBe(11345);
    expect(audit.summary.separatelyReviewedBundledParaphrases).toBe(7);
    expect(audit.failures).toEqual([]);
  });

  it("rejects stale corrections rather than silently overwriting new source text", () => {
    expect(() =>
      applyMeaningCorrections(
        [{ 1: { word: "new source" } }],
        [{ kind: "replace", verse: "1:1", word: "word", before: "old source", after: "correction" }],
      ),
    ).toThrow("Stale correction");
  });

  it("detects competing/duplicated vowels without rejecting ordinary shadda plus vowel", () => {
    expect(invalidMarkClusters("لِمََ هنيئاًً وََ إلهٍٍ")).toHaveLength(4);
    expect(invalidMarkClusters("تَتْرُكُهم وتتجاوَزُهم. الطَّلْقَةَ")).toEqual([]);
  });

  it("keeps quoted verses inside their explanations and splits neighbouring glosses", () => {
    const data = parseIndependentRecords([
      {
        surah: 40,
        ayah: 6,
        text: "﴿كَلِمَتُ رَبِّكَ﴾: قولُه تعالى: ﴿لَأَمۡلَأَنَّ جَهَنَّمَ﴾ [ص: 85].\n﴿أَنَّهُمۡ﴾: الذين كفروا.",
      },
      { surah: 19, ayah: 31, text: "﴿مُبَارَكًا﴾: الخير ﴿مَا دُمۡتُ حَيّٗا﴾: البقاء" },
    ]);
    expect(data).toHaveLength(4);
    expect(data[0].definition).toContain("﴿لَأَمۡلَأَنَّ جَهَنَّمَ﴾");
    expect(data[3].word).toBe("مَا دُمۡتُ حَيّٗا");
  });
});
