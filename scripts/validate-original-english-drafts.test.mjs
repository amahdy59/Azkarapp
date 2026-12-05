import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { originalEnglishDraftPaths, validateOriginalEnglishDraft } from "./validate-original-english-drafts.mjs";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

describe("original Al-Mukhtar and Wird English drafts", () => {
  it.each(originalEnglishDraftPaths)(
    "accounts for actual original pages without calling a partial draft complete: %s",
    (file) => {
      const draft = read(file),
        report = validateOriginalEnglishDraft(draft);
      expect(report.translatedPages).toEqual(
        Array.from({ length: draft.resourceId === "al-mukhtar" ? 64 : 137 }, (_, index) => index + 1),
      );
      expect(report.missingPages).toHaveLength(0);
      expect(report.quranPairs).toHaveLength(draft.resourceId === "al-mukhtar" ? 70 : 74);
      expect(report.independentReview).toBe("not-claimed");
      expect(
        report.quranPairs.every((pair) => pair.arabic && pair.english && pair.translator === "Saheeh International"),
      ).toBe(true);
    },
  );
  it("rejects changed originals, stale source candidates, duplicated pages, missing meanings and fake prose", () => {
    for (const mutate of [
      (draft) => {
        draft.originalPdfSha256 = "changed";
      },
      (draft) => {
        draft.pages[0].sourceCandidatePageSha256 = "changed";
      },
      (draft) => {
        draft.pages.push(draft.pages[0]);
      },
      (draft) => {
        draft.pages[0].blocks[0].text = "TODO";
      },
      (draft) => {
        draft.pages[0].blocks[0].text = "A changed translation";
      },
      (draft) => {
        draft.pages[3].blocks[3].meaning.start = "Invented meaning";
      },
      (draft) => {
        draft.pages[1].blocks[1].entries[0].printedPage = 999;
      },
      (draft) => {
        draft.pages[3].blocks[0].ranges[0][2] = 2;
      },
    ]) {
      const draft = read(originalEnglishDraftPaths[0]);
      mutate(draft);
      expect(() => validateOriginalEnglishDraft(draft)).toThrow();
    }
    const wird = read(originalEnglishDraftPaths[1]);
    wird.pages[4].blocks[0].meanings.reverse();
    expect(() => validateOriginalEnglishDraft(wird)).toThrow(/Quran meaning/);
  });
  it("does not confuse complete page coverage with partial coverage or independent acceptance", () => {
    const mukhtar = read(originalEnglishDraftPaths[0]);
    expect(validateOriginalEnglishDraft(mukhtar).status).toBe("complete-original-draft-not-independent-acceptance");
    mukhtar.status = "partial-original-page-translation-draft-not-activated";
    expect(() => validateOriginalEnglishDraft(mukhtar)).toThrow(/completeness mismatch/);
    const wird = read(originalEnglishDraftPaths[1]);
    wird.status = "partial-original-page-translation-draft-not-activated";
    expect(() => validateOriginalEnglishDraft(wird)).toThrow(/completeness mismatch/);
  });
  it("retains the image-only Wird back cover and cross-page source distinctions", () => {
    const wird = read(originalEnglishDraftPaths[1]);
    const cover = wird.pages.find((page) => page.sourcePage === 137);
    expect(cover.blocks.map((block) => block.text ?? block.description).join(" ")).toContain("Remember your Creator");
    expect(cover.blocks.at(-1).description).toContain("absent from the extraction candidate");
    const distress = wird.pages.find((page) => page.sourcePage === 113);
    expect(distress.blocks.at(-1).translationNote).toContain("al-Azim (Magnificent)");
    const quran = validateOriginalEnglishDraft(wird).quranPairs;
    expect(quran.filter((pair) => pair.ref === "2:286").map((pair) => pair.sourcePage)).toEqual([36, 37]);
    expect(quran.filter((pair) => pair.ref === "112:4").map((pair) => pair.sourcePage)).toEqual([96, 97]);
  });
});
