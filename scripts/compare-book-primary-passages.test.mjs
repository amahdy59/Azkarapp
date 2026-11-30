import fs from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  buildPrimaryPassageComparison,
  containsPrimaryWords,
  normalizePrimaryWords,
  primaryPassagePath,
} from "./compare-book-primary-passages.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const hash = (value) => createHash("sha256").update(value).digest("hex");
const comparison = read(primaryPassagePath);
const snapshots = read("docs/learning/audit/primary-source-snapshots-2026-11-29.json");
const ledger = read("docs/learning/audit/primary-reference-checks-2026-11-29.json");
const check = (id) => ledger.checks.find((entry) => entry.id === id);

describe("bounded book primary-source comparison", () => {
  it("rejects partial-word, short, reordered and added-word matches", () => {
    expect(containsPrimaryWords("قال اللهم إني أسألك العفو والعافية", "اللهم إني أسألك العفو والعافية")).toBe(true);
    expect(containsPrimaryWords("قال اللهم إني أسألك العفو والعافية", "اللهم إني أسألك العف")).toBe(false);
    expect(containsPrimaryWords("قال اللهم إني أسألك العفو والعافية", "اللهم إني أسألك العفو كريم والعافية")).toBe(
      false,
    );
    expect(containsPrimaryWords("قال اللهم إني أسألك العفو والعافية", "اللهم إني أسألك العافية والعفو")).toBe(false);
    expect(containsPrimaryWords("قال اللهم اغفر لي", "اللهم اغفر لي")).toBe(false);
    expect(normalizePrimaryWords("السَّمَاوَات")).not.toBe(normalizePrimaryWords("السَّمَوَات"));
  });

  it("reproduces the complete artifact and binds every input without changing authoring text", () => {
    expect(buildPrimaryPassageComparison()).toEqual(comparison);
    for (const input of comparison.inputs) expect(hash(fs.readFileSync(input.file))).toBe(input.sha256);
    expect(comparison.summary.passageOccurrences).toBe(673);
    expect(comparison.summary.distinctWordingGroups).toBe(570);
    expect(comparison.summary.fullyVerifiedBooks).toBe(0);
    expect(comparison.status).toBe("reproducible-wording-comparison-reference-audit-open");
    expect(new Set(comparison.passages.map((passage) => passage.id)).size).toBe(comparison.passages.length);
  });

  it("joins continuation cards with a space and retains crossed original pages", () => {
    expect(comparison.passages.find((entry) => entry.id === "al-mukhtar:item-207").pdfPages).toEqual([59]);
    const passage = comparison.passages.find((entry) => entry.id === "al-mukhtar:item-59");
    expect(passage.pdfPages).toEqual([18, 19]);
    expect(normalizePrimaryWords(passage.body)).toContain("الموت راحة");
    expect(passage.wordingResult).toBe("complete-normalized-passage-found-in-primary-display");
    const group = comparison.wordingGroups.find((entry) => entry.id === passage.wordingGroup);
    expect(group.primaryMatches.map((entry) => entry.id)).toContain("muslim:2720");
    expect(group.occurrences.some((id) => id.startsWith("dalil-al-mutamir-full:"))).toBe(true);
  });

  it("keeps Quran, legacy extraction, no-match and phrase matches outside reference acceptance", () => {
    expect(comparison.passages.filter((entry) => entry.book === "al-mukhtar")).toHaveLength(207);
    expect(
      comparison.passages.filter((entry) => entry.book === "al-mukhtar" && entry.kind === "quran-excerpt"),
    ).toHaveLength(49);
    // The remaining scrambled Wird paragraphs are now source-compared semantic paragraphs.
    expect(comparison.passages.filter((entry) => entry.kind === "unstructured-source-paragraph")).toHaveLength(0);
    expect(
      comparison.passages.filter(
        (entry) => entry.book === "al-wird-an-nabawi" && entry.kind === "explicit-quotation-candidate",
      ),
    ).toHaveLength(206);
    expect(comparison.passages.every((entry) => entry.referenceAcceptance === "not-inferred-from-wording-match")).toBe(
      true,
    );
    expect(comparison.limits.join(" ")).toContain("does not mean fabricated");
    const unresolved = comparison.passages.find((entry) => entry.id === "al-mukhtar:item-52");
    expect(unresolved.wordingResult).toBe("no-complete-match-in-captured-subset");
  });

  it("preserves canonical source aliases, Arabic fingerprints and failed acquisition separately", () => {
    expect(snapshots.records).toHaveLength(290);
    expect(new Set(snapshots.records.map((entry) => entry.id)).size).toBe(290);
    for (const source of snapshots.records) {
      expect(hash(source.arabicWithChain)).toBe(source.arabicSha256);
      expect(source.arabicWithChain).toMatch(/[\u0600-\u06ff]/);
      expect(source.reference).toBeTruthy();
      expect(source.url).toMatch(/^https:\/\//);
    }
    expect(snapshots.records.find((entry) => entry.id === "muslim:487a").requestedId).toBe("muslim:487");
    expect(snapshots.records.find((entry) => entry.id === "muslim:1218a").arabicWithChain).toContain(
      "ثَلاَثَ مَرَّاتٍ",
    );
    expect(snapshots.acquisitionFailures.some((entry) => !entry.resolvedBy)).toBe(true);
    expect(snapshots.status).toBe("primary-text-acquisition-not-book-approval");
  });

  it("retains separate companion attributions and unsupported fixed-count claims", () => {
    for (const id of [
      "abu-darda-companion-attribution",
      "thunder-ibn-zubayr-attribution",
      "opening-umar-companion-route",
    ])
      expect(check(id).books[0].result).toMatch(/companion/);
    const count = check("bowing-prostration-three-count-boundary");
    expect(count.books.map((book) => book.item)).toEqual([176, 186, 195]);
    expect(count.finding).toContain("all three count claims open");
    expect(check("guidance-two-separate-muslim-forms").references.map((entry) => entry.number)).toEqual([
      "2725a",
      "2725b",
    ]);
    expect(check("guidance-two-separate-muslim-forms").books[0].result).toBe(
      "two-supported-alternative-forms-not-one-continuous-matn",
    );
  });

  it("keeps named contrary grades, spelling and added words visible", () => {
    expect(check("rushd-route-and-grade-disagreement").finding).toContain("Darussalam grade is Daif");
    expect(check("knowledge-prayer-route-grade").finding).toContain("حسن غريب");
    expect(check("ali-prayer-positions-excerpts").finding).toContain("Both have حنيفا وما أنا");
    expect(check("umrah-safa-dhikr-jabir").finding).toContain("inserted يحيي ويميت");
    expect(check("turner-hearts-numbering").references[0].number).toBe("2655");
    expect(ledger.checks.every((entry) => entry.independentReview === "pending")).toBe(true);
  });

  it("gives every new scoped finding an inspectable source and exact passage locator", () => {
    const archive = read("docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json");
    const sourceIds = new Set([...snapshots.records.map((entry) => entry.id), ...Object.keys(archive)]);
    const passageIds = new Set(comparison.passages.map((entry) => entry.id));
    for (const entry of ledger.checks.filter((entry) => entry.evidence)) {
      expect(entry.evidence.sourceIds.every((id) => sourceIds.has(id))).toBe(true);
      expect(entry.evidence.passageIds.length).toBeGreaterThan(0);
      expect(entry.evidence.passageIds.every((id) => passageIds.has(id))).toBe(true);
      expect(entry.books.every((book) => book.pdfPages.length > 0 && book.pdfPages.every(Number.isInteger))).toBe(true);
    }
    expect(ledger.checks.filter((entry) => entry.evidence)).toHaveLength(73);
  });

  it("binds preferred readings to unchanged originals and a complete supported route", () => {
    const proposals = read("docs/learning/audit/preferred-reading-proposals-2026-11-29.json");
    const archive = read("docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json");
    expect(proposals.items).toHaveLength(12);
    for (const input of proposals.inputs) expect(hash(fs.readFileSync(input.file))).toBe(input.sha256);
    for (const item of proposals.items) {
      expect(item.runtimeApplied).toBe(false);
      expect(item.independentReview).toBe("pending");
      expect(item.scopedCheckIds.every((id) => check(id))).toBe(true);
      for (const original of item.originals) {
        expect(hash(original.text)).toBe(original.textSha256);
        expect(comparison.passages.find((entry) => entry.id === original.passageId).body).toBe(original.text);
      }
      const preferred = item.preferredReading;
      const source = snapshots.records.find((entry) => entry.id === preferred.sourceId) ?? archive[preferred.sourceId];
      expect(hash(source.arabicWithChain)).toBe(preferred.sourceArabicSha256);
      if (preferred.text) expect(containsPrimaryWords(source.arabicWithChain, preferred.text, 3)).toBe(true);
    }
    const distress = proposals.items.find((entry) => entry.id === "wird-distress-greatness");
    expect(normalizePrimaryWords(distress.originals[0].text)).toContain("العليم الحليم");
    expect(distress.preferredReading.text).toContain("العظيم الحليم");
    expect(proposals.items.find((entry) => entry.id === "separate-count-evidence").preferredReading.text).toBeNull();
  });
});
