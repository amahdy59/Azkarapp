import { describe, expect, it } from "vitest";
import { auditTajweedSource, editionDigest } from "./audit-tajweed-source.mjs";

// Synthetic ASCII/Unicode plumbing fixtures, never authored Quran or religious rulings.
function fixture() {
  const ayahs = { "1:1": "one two", "1:2": "three" };
  return {
    canonicalKeys: ["1:1", "1:2"],
    edition: { id: "synthetic", riwayah: "hafs-an-asim", source: { verified: true }, ayahs },
    corpus: {
      version: "fixture",
      riwayah: "hafs-an-asim",
      topics: [{ id: "topic" }],
      categories: [{ id: "category", topic: "topic" }],
      hukums: [{ id: "hukum", category: "category" }],
      rules: [{ id: "rule", hukum: "hukum", status: "stable" }],
    },
    annotations: {
      corpusVersion: "fixture",
      riwayah: "hafs-an-asim",
      edition: { id: "synthetic", sha256: editionDigest(ayahs), ayahCount: 2 },
      ruleIds: ["rule"],
      spans: { "1:1": [[0, 7, 0, 4, 7]] },
    },
    localWords: {
      "1:1": [
        { position: 1, text: "one" },
        { position: 2, text: "two" },
      ],
      "1:2": [{ position: 1, text: "three" }],
    },
  };
}

describe("Tajweed source qualification without religious approval", () => {
  it("digests in canonical order without accepting ambiguous separator text", () => {
    const value = fixture();
    expect(editionDigest({ "1:2": "three", "1:1": "one two" })).toBe(value.annotations.edition.sha256);
    value.edition.ayahs["1:1"] += "\x01";
    expect(() => auditTajweedSource(value)).toThrow("Digest separator in source");
  });
  it("verifies exact text/focus mapping without treating clean structure as content approval", () => {
    const result = auditTajweedSource(fixture());
    expect(result.runtimeApproved).toBe(false);
    expect(result.counts).toMatchObject({ spanCount: 1, exactAyahs: 2, mismatchedAyahs: 0 });
    expect(result.ayahsWithoutSpans).toEqual(["1:2"]);
    expect(result.blockers).toContain("no-repository-content-review-sign-off");
  });

  it("does not normalize combining marks or reuse offsets after one changed code point", () => {
    const value = fixture();
    value.edition.ayahs["1:2"] = String.fromCodePoint(0x61, 0x301);
    value.annotations.edition.sha256 = editionDigest(value.edition.ayahs);
    value.localWords["1:2"][0].text = String.fromCodePoint(0xe1);
    const result = auditTajweedSource(value);
    expect(result.mismatchKeys).toEqual(["1:2"]);
    expect(result.blockers).toContain("exact-local-text-mismatch-no-offset-transfer");
  });

  it("uses code points, rejecting an offset valid only under UTF-16 indexing", () => {
    const value = fixture();
    const text = String.fromCodePoint(0x1f600, 0x61);
    value.edition.ayahs["1:2"] = text;
    value.localWords["1:2"][0].text = text;
    value.annotations.edition.sha256 = editionDigest(value.edition.ayahs);
    value.annotations.spans["1:2"] = [[1, 2, 0]];
    expect(auditTajweedSource(value).counts.spanCount).toBe(2);
    value.annotations.spans["1:2"] = [[1, 3, 0]];
    expect(() => auditTajweedSource(value)).toThrow("Span outside exact text");
  });

  it.each([
    ["substituted edition", (v) => (v.edition.ayahs["1:1"] = "one TWO"), "digest mismatch"],
    ["wrong corpus", (v) => (v.corpus.version = "other"), "version mismatch"],
    ["missing version", (v) => delete v.corpus.version, "Missing corpus version"],
    ["wrong edition id", (v) => (v.annotations.edition.id = "other"), "identity mismatch"],
    ["wrong riwayah", (v) => (v.edition.riwayah = "other"), "Unsupported riwayah"],
    ["missing ayah", (v) => delete v.edition.ayahs["1:2"], "Source ayah keys differ"],
    ["substituted key", (v) => (v.annotations.spans["9:0"] = []), "Unknown span ayah"],
    ["missing local words", (v) => delete v.localWords["1:2"], "Local ayah keys differ"],
    ["repeated word position", (v) => (v.localWords["1:1"][1].position = 1), "Non-contiguous local"],
    ["unknown rule", (v) => (v.annotations.ruleIds[0] = "unknown"), "Unknown annotation rule"],
    ["unknown status", (v) => (v.corpus.rules[0].status = "reviewed"), "Unknown rule status"],
    ["unknown hukum", (v) => (v.corpus.rules[0].hukum = "unknown"), "Unknown rule hukum"],
    ["disabled rule", (v) => (v.corpus.rules[0].status = "disabled"), "Disabled rule emitted"],
    ["negative span", (v) => (v.annotations.spans["1:1"] = [[-1, 3, 0]]), "Span outside"],
    ["empty span", (v) => (v.annotations.spans["1:1"] = [[1, 1, 0]]), "Span outside"],
    ["bad focus", (v) => (v.annotations.spans["1:1"] = [[0, 3, 0, 2, 4]]), "Focus outside"],
    ["fractional index", (v) => (v.annotations.spans["1:1"] = [[0, 3, 0.5]]), "Non-integer"],
    ["bad rule index", (v) => (v.annotations.spans["1:1"] = [[0, 3, 1]]), "Unknown span rule index"],
  ])("rejects %s before any mapping is accepted", (_name, mutate, error) => {
    const value = fixture();
    mutate(value);
    expect(() => auditTajweedSource(value)).toThrow(error);
  });

  it("records source review flags and cross-word context rather than silently dropping them", () => {
    const value = fixture();
    value.edition.source.verified = false;
    value.corpus.rules[0].status = "disputed";
    value.corpus.rules[0].needsReview = true;
    value.annotations.spans["1:1"] = [[0, 7, 0]];
    const result = auditTajweedSource(value);
    expect(result.counts).toMatchObject({ flaggedSpanCount: 1, crossWordFocusCount: 1, needsReviewRules: 1 });
    expect(result.disputedRuleIds).toEqual(["rule"]);
    expect(result.blockers).toContain("annotation-edition-provenance-not-verified");
    expect(result.blockers).toContain("pending-or-disputed-rulings-require-qualified-review");
    expect(value.edition.ayahs["1:1"]).toBe("one two");
  });
});
