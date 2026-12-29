import fs from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import catalogue from "./catalogue.json";
import { decodeLearningEditorialData } from "./editorialCodec";
import { applyLearningReadingCorrections } from "./readingCorrections";
import { planLearningEndnotes } from "./readingEndnotes";
import {
  endsSentenceCleanly,
  findReadingPageIndex,
  hasOpenDelimiters,
  learningNodeText,
  planLearningPages,
} from "./readingPages";
import { extractExplicitRepeatCount, extractPassageMeta } from "./readingPassages";
import type { LearningPack, LearningResource } from "./types";

const root = path.resolve(import.meta.dirname, "../../..");

function loadCorrectedPack(resource: LearningResource): LearningPack {
  const pack = JSON.parse(
    gunzipSync(fs.readFileSync(path.join(root, "docs/learning/assets", resource.pack.path))).toString("utf8"),
  ) as LearningPack;
  const editorial = decodeLearningEditorialData(
    gunzipSync(fs.readFileSync(path.join(root, "src/app/learning/editorialData.runtime.bin"))),
  );
  return applyLearningReadingCorrections(pack, resource, editorial);
}

describe("unsplit learning reading pages and passages", () => {
  it("keeps source-derived page context metadata without changing source identities", () => {
    const mukhtar = (catalogue as LearningResource[]).find((r) => r.id === "al-mukhtar" && r.language === "ar")!;
    const pack = loadCorrectedPack(mukhtar);
    const plan = planLearningPages(pack);

    for (const page of plan.pages) {
      expect(page.contextTitle).toBe(page.title);
      expect(["heading", "unit-title", "source-page"]).toContain(page.contextKind);
    }

    const page16 = plan.pages[findReadingPageIndex(plan, "p-16")]!;
    expect(page16.unitIds).toEqual(expect.arrayContaining(["p-16", "p-17"]));
    expect(page16.contextTitle).toBe(page16.title);
    expect(page16.unitIds.length).toBeGreaterThan(1);
  });

  it("provides context metadata for every published learning edition", () => {
    for (const resource of catalogue as LearningResource[]) {
      const pack = loadCorrectedPack(resource);
      const plan = planLearningPages(pack);
      expect(plan.pages.length).toBeGreaterThan(2);
      for (const page of plan.pages) {
        expect(page.contextTitle, `${resource.id}:${resource.language}:${page.id}`).toBe(page.title);
        expect(page.contextKind, `${resource.id}:${resource.language}:${page.id}`).toMatch(
          /^(heading|unit-title|source-page)$/u,
        );
      }
    }
  });

  it("keeps reviewed Al-Wird introduction boundaries separate until source review approves a group", () => {
    const wird = (catalogue as LearningResource[]).find((r) => r.id === "al-wird-an-nabawi" && r.language === "ar")!;
    const pack = loadCorrectedPack(wird);
    const plan = planLearningPages(pack);

    for (const id of ["p-6", "p-7", "p-8"] as const) {
      expect(plan.pages[findReadingPageIndex(plan, id)]!.unitIds).toContain(id);
    }
    expect(plan.pages[findReadingPageIndex(plan, "p-6")]!.unitIds).not.toContain("p-7");
    expect(plan.pages[findReadingPageIndex(plan, "p-7")]!.unitIds).not.toContain("p-8");
  });

  it("keeps split hadiths, duas, and Qur'anic verses whole across adjacent source units", () => {
    const mukhtar = (catalogue as LearningResource[]).find((r) => r.id === "al-mukhtar" && r.language === "ar")!;
    const pack = loadCorrectedPack(mukhtar);
    const plan = planLearningPages(pack);

    // Every unit in pack resolves cleanly to a logical page.
    for (const unit of pack.units) {
      const idx = findReadingPageIndex(plan, unit.id);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(plan.pages.length);
    }

    // Dual-page Dua #50 spanning p-16 -> p-17 must live on ONE unsplit page at p-16,
    // and p-17 / p-48 resolve cleanly to the page containing their coalesced opening lines.
    const idx16 = findReadingPageIndex(plan, "p-16");
    const page16 = plan.pages[idx16]!;
    expect(page16.unitId).toBe("p-16");
    expect(page16.unitIds).toContain("p-16");
    expect(page16.unitIds).toContain("p-17");
    expect(learningNodeText(page16.segments[0]!.nodes[0]!) + page47OrMergedText(page16)).toContain(
      "اللَّهُمَّ رَبَّ جَبْرَائِيلَ",
    );
    expect(plan.pages[findReadingPageIndex(plan, "p-17")]!.unitIds).toContain("p-17");
    expect(plan.pages[findReadingPageIndex(plan, "p-48")]!.unitIds).toContain("p-48");
    expect(new Set(plan.pages.map((p) => p.id)).size).toBe(plan.pages.length);

    // Istikharah p-47 -> p-48 must not end mid-sentence across a page break.
    const idx47 = findReadingPageIndex(plan, "p-47");
    const page47Text = page47OrMergedText(plan.pages[idx47]!);
    expect(hasOpenDelimiters(page47Text)).toBe(false);

    // Every content page (excluding cover/TOC) closes cleanly without open Qur'an or hadith delimiters.
    for (const page of plan.pages.filter((item) => !item.isCover && !item.isContents)) {
      const combined = page47OrMergedText(page);
      expect(hasOpenDelimiters(combined), `Open delimiter on ${mukhtar.id} ${page.id}`).toBe(false);
    }
  });

  it("plans unbroken reading pages across all published catalogue packs", () => {
    for (const resource of catalogue as LearningResource[]) {
      const pack = loadCorrectedPack(resource);
      const endnotes = planLearningEndnotes(pack);
      const plan = planLearningPages(pack, endnotes);
      expect(plan.pages.length).toBeGreaterThan(2);
      expect(plan.pages[0]!.isCover).toBe(true);

      for (const page of plan.pages.filter((item) => !item.isCover && !item.isContents)) {
        const text = page.segments
          .flatMap((seg) => seg.nodes)
          .map((n) => learningNodeText(n))
          .join(" ");
        expect(hasOpenDelimiters(text), `Open delimiter in ${resource.id}:${resource.language} ${page.id}`).toBe(false);
      }
    }
  });

  it("keeps endnote attachments valid even when split English paragraphs coalesce across pages", () => {
    const syntheticPack: LearningPack = {
      schema: 1,
      resourceId: "al-mukhtar",
      language: "en",
      contents: [{ title: "Supplications", unitId: "p-2" }],
      units: [
        {
          id: "p-1",
          sourcePage: 1,
          title: "Cover",
          text: "Cover",
          nodes: [{ tag: "h2", children: ["Cover"] }],
        },
        {
          id: "p-2",
          sourcePage: 2,
          title: "Supplications",
          text: "First half of a long hadith",
          nodes: [
            { tag: "h2", children: ["Supplications"] },
            { tag: "p", children: ["O Allah, I ask You for guidance"] },
            { tag: "aside", className: "note", children: ["Editorial note for p-2."] },
          ],
        },
        {
          id: "p-3",
          sourcePage: 3,
          title: "Supplications",
          text: "and piety and chastity.",
          nodes: [{ tag: "p", children: ["and piety and chastity."] }],
        },
      ],
    };

    const endnotes = planLearningEndnotes(syntheticPack);
    const plan = planLearningPages(syntheticPack, endnotes);
    expect(plan.pages).toHaveLength(2);
    const bodyPage = plan.pages[1]!;
    expect(bodyPage.unitIds).toEqual(["p-2", "p-3"]);
    const mergedP = bodyPage.segments[0]!.nodes.find((n) => typeof n !== "string" && n.tag === "p")!;
    expect(learningNodeText(mergedP)).toContain("O Allah, I ask You for guidance and piety and chastity.");
    expect(plan.endnotes?.after.get(mergedP)).toHaveLength(1);
    expect(endsSentenceCleanly(learningNodeText(mergedP))).toBe(true);
  });

  it("extracts explicit devotional counts and formatted passage metadata cleanly", () => {
    expect(extractExplicitRepeatCount("من قالها ثلاث مرات لم يضره شيء")).toBe(3);
    expect(extractExplicitRepeatCount("يقول مائة مرة")).toBe(100);
    expect(extractExplicitRepeatCount("recite 7 times")).toBe(7);
    expect(extractExplicitRepeatCount("plain prose without any count")).toBeUndefined();

    const meta = extractPassageMeta(
      {
        tag: "div",
        className: "panel",
        children: [
          { tag: "div", className: "metadata", children: ["50"] },
          { tag: "p", className: "text", children: ["اللهم إني أسألك من الخير كله ثلاث مرات."] },
        ],
      },
      { bookTitle: "المختار", language: "ar", unitId: "p-16", sourcePage: 16, ordinal: 1 },
    );
    expect(meta?.suggestedCount).toBe(3);
    expect(meta?.copyText).toContain("المختار (ص 16)");
  });
});

function page47OrMergedText(page: ReturnType<typeof planLearningPages>["pages"][number]) {
  return page.segments
    .flatMap((seg) => seg.nodes)
    .map((n) => learningNodeText(n))
    .join(" ");
}
