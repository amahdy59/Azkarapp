import fs from "node:fs";
import { describe, expect, it } from "vitest";
import {
  validateFullUmrahEnglish,
  fullEnglishDraftPath,
  fullArabicSourcePath,
  fullEnglishReviewPath,
  validateFullUmrahReview,
} from "./validate-full-umrah-english.mjs";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
describe("full-source Umrah English authoring", () => {
  it("accounts for all source pages without granting independent acceptance", () => {
    const result = validateFullUmrahEnglish();
    expect(result.translatedPages).toEqual(Array.from({ length: 138 }, (_, index) => index + 1));
    expect(result.missingPages).toHaveLength(0);
    expect(result.quranPairs).toHaveLength(104);
    expect(result.translatedBlocks).toBe(978);
    expect(result.translationNotes).toHaveLength(6);
    expect(result.scopedReviewPages).toEqual(Array.from({ length: 19 }, (_, index) => index + 28));
    expect(
      result.quranPairs.every((pair) => pair.arabic && pair.english && pair.translator === "Saheeh International"),
    ).toBe(true);
    expect(result.independentReview).toBe("not-claimed");
    expect(result.status).toBe("complete-source-draft-not-independent-acceptance");
  });
  it("rejects stale translations and missing or invented scoped source findings", () => {
    const draft = read(fullEnglishDraftPath);
    const source = read(fullArabicSourcePath);
    for (const mutate of [
      (review) => {
        review.reviewPages[0].englishPageSha256 = "changed";
      },
      (review) => {
        review.reviewPages.pop();
      },
      (review) => {
        review.reviewPages[0].findingIds.push("invented");
      },
      (review) => {
        review.independentReview = "accepted";
      },
    ]) {
      const review = read(fullEnglishReviewPath);
      mutate(review);
      expect(() => validateFullUmrahReview(review, draft, source)).toThrow();
    }
    draft.pages[27].blocks[0].text += " changed";
    expect(() => validateFullUmrahReview(read(fullEnglishReviewPath), draft, source)).toThrow(/Stale/);
  });
  it("rejects changed sources, dropped list items, reordered pages and invented Quran meaning boundaries", () => {
    const original = read(fullArabicSourcePath);
    for (const mutate of [
      (draft) => {
        draft.pages[0].sourcePageSha256 = "changed";
      },
      (draft) => {
        draft.pages[0].blocks[1].items.pop();
      },
      (draft) => {
        draft.pages.reverse();
      },
      (draft) => {
        draft.pages[4].blocks[8].ranges[0][1] = 1;
      },
      (draft) => {
        draft.pages[4].blocks[8].meaning.start = "Invented translation";
      },
      (draft) => {
        draft.pages[4].blocks[8].meaning = { ref: "2:201", mode: "full" };
      },
      (draft) => {
        draft.pages[0].blocks[0].text = "TODO";
      },
      (draft) => {
        delete draft.pages[53].blocks[4].correct;
      },
      (draft) => {
        draft.pages[63].blocks[0].quranPairs.pop();
      },
      (draft) => {
        draft.pages[64].blocks[2].quranPair.field = "correct";
      },
      (draft) => {
        draft.pages[59].blocks[2].quranPair.ranges[0][1] = 1;
      },
      (draft) => {
        draft.pages[64].blocks[2].error = "The quotation was omitted.";
      },
      (draft) => {
        draft.pages[63].blocks[0].quranPairs.reverse();
      },
      (draft) => {
        draft.pages[131].blocks[1].entries[0].targetUnitId = "p-9";
      },
      (draft) => {
        draft.pages[135].blocks[0].entries.pop();
      },
      (draft) => {
        delete draft.pages[136].blocks[0].description;
      },
      (draft) => {
        draft.pages[129].blocks[1].labels.pop();
      },
      (draft) => {
        draft.pages[97].blocks[9].quranPair.ranges[0][2] = 6;
      },
      (draft) => {
        draft.pages[98].blocks[0].quranPair = undefined;
      },
      (draft) => {
        draft.pages.pop();
      },
    ]) {
      const draft = read(fullEnglishDraftPath);
      mutate(draft);
      expect(() => validateFullUmrahEnglish(draft, original)).toThrow();
    }
    const source = read(fullArabicSourcePath);
    source.pages[0].blocks[0].text += " changed";
    expect(() => validateFullUmrahEnglish(read(fullEnglishDraftPath), source)).toThrow(/source page/);
  });
});
