import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { buildAllBookReferenceReview, referenceReviewPath } from "./audit-all-book-references.mjs";

describe("all-three-book reference coverage", () => {
  it("accounts for every original page and exact current edition without promoting unfinished reviews", () => {
    const current = buildAllBookReferenceReview();
    expect(JSON.parse(fs.readFileSync(referenceReviewPath, "utf8"))).toEqual(current);
    expect(current.books.map((book) => book.pages.length)).toEqual([64, 137, 138]);
    expect(current.coverage).toEqual({
      originalPages: 339,
      completeSourceUmrahPageRecords: 138,
      legacyAdaptationUnits: 233,
      legacyUmrahUnitsWithUnresolvedOriginalMapping: 32,
    });
    for (const book of current.books) {
      expect(book.primaryReferenceVerification).toBe("not-complete");
      expect(book.pages.map((page) => page.originalPage)).toEqual(
        Array.from({ length: book.pages.length }, (_, i) => i + 1),
      );
      expect(new Set(book.pages.map((page) => page.unitId)).size).toBe(book.pages.length);
      expect(book.pages.every((page) => page.independentReferenceReview === "pending")).toBe(true);
    }
    const full = current.books[2];
    expect(full.pages.every((page) => page.editionId === "dalil-al-mutamir-full")).toBe(true);
    expect(
      full.pages.every((page) => page.sourceImageSha256 && page.sourceComparison === "source-image-compared"),
    ).toBe(true);
    expect(current.books[1].pages[0].printedPage).toBe(0);
    expect(current.completion).toMatch(/^incomplete-/);
    expect(current.primaryReferenceSubset.checks).toBe(110);
    expect(current.books[0].pages[9].primaryReferenceChecks).toContain("distress-primary-wording");
    expect(current.books[1].pages[112].primaryReferenceChecks).toContain("distress-primary-wording");
    expect(current.books[2].pages[105].primaryReferenceChecks).toContain("distress-primary-wording");
    const primary = JSON.parse(fs.readFileSync(current.primaryReferenceSubset.file, "utf8"));
    const distress = primary.checks.find((check) => check.id === "distress-primary-wording");
    expect(distress.books.find((book) => book.id === "al-wird-an-nabawi").result).toBe(
      "printed-wording-differs-review-required",
    );
    expect(primary.checks.every((check) => check.independentReview === "pending")).toBe(true);
    const tahlil = primary.checks.find((check) => check.id === "abu-hurayrah-hundred-tahlil");
    expect(tahlil.references.map((reference) => reference.number)).toContain("2691");
    expect(tahlil.finding).toContain("follow Muslim 2691");
    expect(tahlil.finding).toContain("remaining preposition difference");
    expect(primary.checks.find((check) => check.id === "mukhtar-night-awakening-excerpt").books[0].item).toBe(8);
    const buraydah = primary.checks.find((check) => check.id === "mukhtar-greatest-name-buraydah-route");
    expect(buraydah.references.map((reference) => reference.number)).toEqual(["1493", "3475"]);
    expect(buraydah.finding).toContain("must not be deleted");
  });
});
