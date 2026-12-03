import fs from "node:fs";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import {
  assertPublicationPacketFresh,
  assertDirectReferenceReview,
  assertNumberedReadingReview,
  assertWirdReadingReview,
  buildPublicationReview,
  curriculumPath,
  renderPublicationReview,
  validateCurriculum,
} from "./prepare-publication-review.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
describe("comprehensive curriculum publication preparation", () => {
  it("accounts for every approved stage without relabelling new drafts as accepted runtime lessons", async () => {
    const packet = await buildPublicationReview();
    expect(() => assertPublicationPacketFresh(packet)).not.toThrow();
    expect(packet.worship).toMatchObject({
      existingStages: 33,
      wuduStages: 14,
      prayerStages: 19,
      existingClips: 59,
      proposedTopics: 26,
    });
    expect(packet.books.currentReader).toMatchObject({ editions: 8, units: 710, fullyVerifiedBooks: 0 });
    expect(packet.worship.unretrievedSources).toEqual([]);
    const doc = new JSDOM(renderPublicationReview(packet)).window.document;
    expect(doc.querySelectorAll(".topic")).toHaveLength(26);
    expect(packet.worship.comprehensiveManuscript).toMatchObject({
      lessons: expect.any(Array),
      steps: 139,
      diagrams: 35,
      recitationCards: 17,
      visualLessons: 37,
      visualConceptPanels: 74,
      contextIllustrations: 6,
      independentAcceptance: false,
    });
    expect(doc.querySelectorAll("[data-complete-script]")).toHaveLength(37);
    expect(doc.querySelectorAll('#manuscript a[href$=".pdf"]')).toHaveLength(4);
    expect(doc.querySelectorAll('#manuscript a[href$=".html"]')).toHaveLength(4);
    expect(doc.querySelectorAll(".topic [lang=ar][dir=rtl]")).toHaveLength(52);
    expect(doc.querySelector("#publication").textContent).toContain("no unretrieved sources");
    const visibleFindings = packet.books.directReferenceReview.checks.filter(
      (check) => check.before && (check.disposition.startsWith("new-") || check.resolution),
    );
    expect(packet.books.directReferenceReview.summary).toMatchObject({
      checks: 46,
      resolvedScopedFindings: 23,
      exhaustiveReferenceReview: "open",
    });
    expect(doc.querySelectorAll('#books [data-review-state="resolved"]')).toHaveLength(23);
    expect(doc.querySelectorAll("#books blockquote")).toHaveLength(visibleFindings.length);
    for (const finding of visibleFindings) expect(doc.querySelector("#books").textContent).toContain(finding.before);
    expect(doc.querySelectorAll('#books blockquote[lang="ar"][dir="rtl"]')).toHaveLength(8);
    expect(doc.querySelectorAll('#books blockquote[lang="en"][dir="ltr"]')).toHaveLength(4);
    expect(doc.querySelectorAll('#books a[href$=".pdf"]')).toHaveLength(21);
    expect(doc.querySelectorAll("#books [data-numbered-reading]")).toHaveLength(207);
    expect(doc.querySelectorAll("#books [data-wird-source-check]")).toHaveLength(39);
    const wrongTarget = globalThis.structuredClone(packet.books.directReferenceReview);
    wrongTarget.checks[0].targets[0].currentUnitTextSha256 = "changed";
    const reading = JSON.parse(fs.readFileSync("docs/learning/audit/current-reading-audit-2026-11-30.json"));
    const notes = JSON.parse(fs.readFileSync("src/app/learning/sourceNotes.json"));
    expect(() => assertDirectReferenceReview(wrongTarget, reading, notes)).toThrow(/target/);
    const wrongPrimary = globalThis.structuredClone(packet.books.directReferenceReview);
    wrongPrimary.checks.find((check) => check.primarySourceEvidence?.length).primarySourceEvidence[0].arabicSha256 =
      "0".repeat(64);
    expect(() => assertDirectReferenceReview(wrongPrimary, reading, notes)).toThrow(/primary evidence/);
    expect(() => assertNumberedReadingReview(packet.books.numberedReadingReview, reading)).not.toThrow();
    expect(() => assertWirdReadingReview(packet.books.wirdReadingReview, reading, notes)).not.toThrow();
    for (const mutate of [
      (copy) => copy.pageReadBindings.pop(),
      (copy) => {
        copy.pageReadBindings[0].currentUnitTextSha256 = "changed";
      },
      (copy) => {
        copy.summary.wholeBookAccepted = true;
      },
      (copy) => {
        copy.checks[0].primarySourceEvidence = [];
      },
      (copy) => {
        copy.checks[0].comparison = "";
      },
    ]) {
      const copy = globalThis.structuredClone(packet.books.wirdReadingReview);
      mutate(copy);
      expect(() => assertWirdReadingReview(copy, reading, notes)).toThrow();
    }
    for (const mutate of [
      (copy) => copy.entries.pop(),
      (copy) => {
        copy.summary.wholeBookAccepted = true;
      },
      (copy) => {
        copy.inputs[0].sha256 = "changed";
      },
      (copy) => {
        copy.entries[0].canonicalExcerptSha256 = "changed";
      },
      (copy) => {
        copy.entries[4].sourceEvidence = [];
      },
      (copy) => {
        copy.entries[4].sourceEvidence[0].arabicSha256 = "changed";
      },
    ]) {
      const copy = globalThis.structuredClone(packet.books.numberedReadingReview);
      mutate(copy);
      expect(() => assertNumberedReadingReview(copy, reading)).toThrow();
    }
    for (const sample of packet.books.samples)
      for (const paragraph of sample.paragraphs)
        expect(doc.querySelector("#books").textContent).toContain(paragraph.text);
    const stale = globalThis.structuredClone(packet);
    stale.inputs[0].sha256 = "0".repeat(64);
    expect(() => assertPublicationPacketFresh(stale)).toThrow(/Stale/);
  });
  it("rejects omitted/duplicated stages, invented sources and false acceptance of unretrieved references", () => {
    const content = read("src/app/learning/worshipContent.json");
    const curriculum = read(curriculumPath);
    expect(() => validateCurriculum(curriculum, content)).not.toThrow();
    for (const mutate of [
      (copy) => copy.existing[0].stageIds.pop(),
      (copy) => copy.existing[1].stageIds.push("w00"),
      (copy) => copy.additions[0].sourceIds.push("invented-source"),
      (copy) => {
        copy.additions[0].id = "w00";
      },
      (copy) => {
        copy.sources[0].url = "javascript:alert(1)";
      },
      (copy) => {
        copy.sources.find((source) => source.id === "b1169").primaryArabicSha256 = "0".repeat(64);
      },
      (copy) => {
        copy.sources.find((source) => source.id === "b1245").checked = false;
        copy.additions.find((topic) => topic.id === "S-C").sourceStatus =
          "existing-source-extension-needs-teaching-review";
      },
      (copy) => {
        copy.status = "ready-to-publish";
      },
    ]) {
      const copy = globalThis.structuredClone(curriculum);
      mutate(copy);
      expect(() => validateCurriculum(copy, content)).toThrow();
    }
  });
});
