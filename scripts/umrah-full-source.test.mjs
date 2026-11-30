import fs from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import { sourceReviewHtml } from "./render-umrah-source-review.mjs";
import { collectSourceWords, sourceQuotation, umrahSourceWords } from "./umrah-source-content.mjs";

describe("full Umrah source restoration boundary", () => {
  const manifest = JSON.parse(fs.readFileSync("docs/learning/source-editions/umrah-original-manifest.json", "utf8"));
  const source = JSON.parse(fs.readFileSync("docs/learning/source-editions/umrah-full-source.ar.json", "utf8"));
  it("preserves the exact complete original and all source-page identities", () => {
    const bytes = fs.readFileSync(manifest.original.path);
    expect(bytes.length).toBe(manifest.original.bytes);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(source.originalPdfSha256);
    expect(source.pages.map((page) => page.page)).toEqual(Array.from({ length: 138 }, (_, index) => index + 1));
    expect(new Set(source.pages.map((page) => page.unitId)).size).toBe(138);
    expect(source.readingFormat).toBe("reflowable-semantic-text");
  });
  it("preserves all three exact originals and inventories every original page", () => {
    const originals = JSON.parse(fs.readFileSync("docs/learning/source-editions/originals.json", "utf8"));
    const candidates = JSON.parse(fs.readFileSync("docs/learning/audit/source-candidates-2026-11-27.json", "utf8"));
    expect(originals.books.map((book) => book.pages)).toEqual([64, 137, 138]);
    for (const book of originals.books) {
      const bytes = fs.readFileSync(book.path);
      expect(bytes.length).toBe(book.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(book.sha256);
      const candidate = candidates.sources.find((item) => item.originalPdfSha256 === book.sha256);
      expect(candidate.pages.map((page) => page.page)).toEqual(
        Array.from({ length: book.pages }, (_, index) => index + 1),
      );
    }
  });
  it("keeps pending OCR out of approved text and records original attribution rather than the adaptation foreword", () => {
    expect(source.status).toBe("in-progress-not-activated");
    for (const page of source.pages) {
      expect(page.sourceImageSha256).toMatch(/^[a-f0-9]{64}$/);
      if (page.status === "pending-transcription") expect(page.blocks).toEqual([]);
      else expect(page.blocks.length).toBeGreaterThan(0);
    }
    const introduction = source.pages.find((page) => page.page === 9);
    expect(introduction.blocks.some((block) => block.text?.includes("وقد ساعدني في جمعه بعض طلبة العلم المحبين"))).toBe(
      true,
    );
    expect(introduction.blocks.some((block) => block.text?.includes("بمراجعة ونشر"))).toBe(false);
    expect(source.pages[2].blocks.find((block) => block.type === "list").items).toHaveLength(16);
    expect(manifest.legacyIdentity).toBe("dalil-al-mutamir");
    expect(manifest.legacyEnglishIdentity).toBe("dalil-al-mutamir:en");
  });
  it("renders every compared page with complete Quran ranges, semantic footnotes and an honest progress notice", () => {
    const doc = new JSDOM(sourceReviewHtml()).window.document;
    const compared = source.pages.filter((page) => page.status === "source-image-compared");
    expect([...doc.querySelectorAll(".source-unit")].map((page) => page.id)).toEqual(
      compared.map((page) => page.unitId),
    );
    expect(doc.querySelector(".review-state").textContent).toContain(`${compared.length}`);
    expect(doc.querySelector(".review-state").textContent).toContain("١٣٨");
    expect(doc.querySelectorAll("aside.source-footnote").length).toBe(
      compared.flatMap((page) => page.blocks).filter((block) => block.type === "footnote").length,
    );
    expect(doc.querySelector("#p-35").textContent.trim()).toMatch(/رواه$/);
    expect(doc.querySelector("#p-36 p").textContent).toBe("البخاري ومسلم.");
    expect(doc.querySelector("#p-37 p").textContent).toContain("انتقضت الطهارة");
    expect(doc.querySelector("#p-42 .quran").textContent).not.toContain("وَإِذْ");
    for (const pending of source.pages.filter((page) => page.status === "pending-transcription"))
      expect(doc.getElementById(pending.unitId)).toBeNull();
  });
  it("preserves explicit error/correct pairs and their source order without relying on color", () => {
    const doc = new JSDOM(sourceReviewHtml()).window.document;
    expect(doc.querySelectorAll("#p-54 .source-correction")).toHaveLength(2);
    expect(doc.querySelectorAll("#p-55 .source-correction")).toHaveLength(3);
    for (const page of source.pages) {
      const pairs = page.blocks.filter((block) => block.type === "correction");
      const rendered = [...doc.querySelectorAll(`#${page.unitId} .source-correction`)];
      expect(rendered).toHaveLength(pairs.length);
      for (const [index, pair] of rendered.entries()) {
        expect([...pair.querySelectorAll("dt")].map((label) => label.textContent)).toEqual(["الخطأ", "الصواب"]);
        expect([...pair.querySelectorAll("dd")].map((body) => body.textContent)).toEqual([
          pairs[index].error,
          pairs[index].correct,
        ]);
      }
    }
    expect(doc.querySelector("#p-54").textContent).toContain("ص ٢٣");
    expect(doc.querySelector("#p-55").textContent).toContain("أنه له ارتباط بالإحرام");
  });
  it("retains the Madinah chapter boundary, original bibliography note and split reports", () => {
    const doc = new JSDOM(sourceReviewHtml()).window.document;
    expect(doc.querySelector("#p-69 .source-correction")).not.toBeNull();
    expect(doc.querySelector("#p-70 h3").textContent).toBe("فضل المدينة، وآداب الزيارة:");
    expect(doc.querySelector("#p-71 aside").textContent).toContain("فضل المدينة وآداب سكناها وزيارتها");
    expect(doc.querySelector("#p-76 p:last-child").textContent).toMatch(/بغير اتصال للصفوف؛$/);
    expect(doc.querySelector("#p-77 p").textContent).toMatch(/^فصلاتهم لا تصح/);
    expect(doc.querySelector("#p-77 p:last-child").textContent).toMatch(/من أمتي خليلًا$/);
    expect(doc.querySelector("#p-78 p").textContent).toMatch(/^لاتخذت أبا بكر/);
    expect(doc.querySelector("#p-78 p:last-child").textContent).toMatch(/فهو من$/);
    expect(doc.querySelector("#p-79 p").textContent).toMatch(/^البدع المحدثة/);
    expect(doc.querySelector("#p-79 h3").textContent).toBe("٢: مسجد قباء:");
  });
  it("accounts for all 138 pages, the blank leaf and back-cover text without fabricating source prose", () => {
    expect(source.pages.every((page) => page.status === "source-image-compared")).toBe(true);
    const doc = new JSDOM(sourceReviewHtml()).window.document;
    expect(doc.querySelectorAll("article.source-unit")).toHaveLength(138);
    expect(doc.querySelector(".review-state").textContent).toContain("138");
    expect(doc.querySelector(".review-state").textContent).not.toContain("غير مكتملة");
    expect(doc.querySelector(".review-state").textContent).toContain("لا تمثل نشرًا أو اعتمادًا مستقلًا");
    expect(source.pages[136].blocks.map((block) => block.type)).toEqual(["source-blank"]);
    expect(doc.querySelector("#p-137 .source-description").textContent).toContain("وصف تحريري");
    expect(doc.querySelector("#p-138 h3").textContent).toBe("النسخة الإلكترونية");
    expect(doc.querySelector("#p-138 p").textContent).toBe("امسح بالجوال");
    expect(doc.querySelector("#p-130 .source-labels").textContent).toContain("ثلاث قطع");
    for (const page of source.pages) {
      const link = doc.querySelector(`#${page.unitId} .source-original`);
      expect(link.hash).toBe(`#page=${page.page}`);
      expect(link.href).toContain(source.originalPdfSha256);
    }
  });
  it("links every printed contents row to its original PDF identity and preserves unordered guidance", () => {
    const doc = new JSDOM(sourceReviewHtml()).window.document;
    const blocks = source.pages.flatMap((page) => page.blocks);
    const entries = blocks.filter((block) => block.type === "source-contents").flatMap((block) => block.entries);
    expect(entries).toHaveLength(100);
    expect(doc.querySelectorAll(".source-contents a")).toHaveLength(100);
    for (const [index, link] of [...doc.querySelectorAll(".source-contents a")].entries()) {
      const entry = entries[index];
      expect(link.getAttribute("href")).toBe(`#${entry.targetUnitId}`);
      expect(entry.targetUnitId).toBe(`p-${entry.printedPage + 1}`);
      expect(link.querySelector("span").textContent).toBe(entry.label);
      expect(doc.getElementById(entry.targetUnitId)).not.toBeNull();
    }
    for (const page of source.pages) {
      const lists = page.blocks.filter((block) => block.type === "bullet-list");
      expect(
        [...doc.querySelectorAll(`#${page.unitId}>ul`)].map((list) =>
          [...list.children].map((item) => item.textContent),
        ),
      ).toEqual(lists.map((block) => block.items));
    }
  });
  it("preserves canonical words across a printed-page split and refuses invalid or missing ranges", () => {
    const words = umrahSourceWords();
    // Reassemble a synthetic page split using unchanged canonical word bytes.
    const original = [];
    for (const page of [48, 49]) {
      for (const verse of JSON.parse(fs.readFileSync(`public/data/mushaf/${page}.json`, "utf8")))
        if (verse.k === "2:282") original.push(...verse.w.filter((word) => !word[2]));
    }
    original.sort((a, b) => a[0] - b[0]);
    expect(original.length).toBeGreaterThan(100);
    const split = collectSourceWords([
      [{ k: "2:282", w: original.slice(0, 50) }],
      [{ k: "2:282", w: original.slice(50) }],
    ]);
    expect(sourceQuotation(split, [["2:282", 1, original.length]])).toBe(original.map((word) => word[3]).join(" "));
    expect(() => sourceQuotation(words, [["2:282", 0, 1]])).toThrow("Invalid source quotation");
    expect(() => sourceQuotation(words, [["2:282", 3, 2]])).toThrow("Invalid source quotation");
    expect(() => sourceQuotation(words, [["2:282", 1, 1000]])).toThrow("Incomplete source quotation");
    expect(() =>
      sourceQuotation(
        new Map([
          [
            "1:1",
            [
              [1, 0, false, "a"],
              [1, 0, false, "b"],
            ],
          ],
        ]),
        [["1:1", 1, 2]],
      ),
    ).toThrow("Incomplete source quotation");
    for (const block of source.pages.flatMap((page) => page.blocks).filter((block) => block.type === "quran"))
      expect(sourceQuotation(words, block.ranges).length).toBeGreaterThan(0);
  });
  it("binds every inline excerpt to exact source text and canonical words without expanding it", () => {
    const inline = JSON.parse(fs.readFileSync("docs/learning/source-editions/umrah-inline-quran.json", "utf8"));
    const words = umrahSourceWords();
    const doc = new JSDOM(sourceReviewHtml()).window.document;
    expect(inline.originalPdfSha256).toBe(source.originalPdfSha256);
    expect(inline.entries).toHaveLength(9);
    expect(doc.querySelectorAll(".inline-quran")).toHaveLength(9);
    for (const entry of inline.entries) {
      const text = source.pages[entry.page - 1].blocks[entry.blockIndex][entry.field];
      expect(createHash("sha256").update(text).digest("hex")).toBe(entry.sourceTextSha256);
      expect([...text.matchAll(/﴿([^﴾]+)﴾/g)][entry.occurrence][1]).toBe(entry.quotation);
      expect(createHash("sha256").update(sourceQuotation(words, entry.ranges)).digest("hex")).toBe(
        entry.canonicalTextSha256,
      );
    }
    expect(doc.querySelector("#p-64 .inline-quran").textContent).toBe("﴿قل يا أيها الكافرون﴾");
  });
});
