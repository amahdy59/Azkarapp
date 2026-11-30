import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { JSDOM } from "jsdom";
import { fullUmrahEnglishReviewHtml } from "./render-full-umrah-english-review.mjs";
import { fullEnglishDraftPath } from "./validate-full-umrah-english.mjs";

describe("complete Umrah English review artifact", () => {
  it("renders every source block, all Quran pairs, actual contents targets and unresolved notes", () => {
    const draft = JSON.parse(fs.readFileSync(fullEnglishDraftPath, "utf8"));
    const document = new JSDOM(fullUmrahEnglishReviewHtml()).window.document;
    expect(document.querySelectorAll("article")).toHaveLength(138);
    expect(document.querySelectorAll("[data-english-block]")).toHaveLength(978);
    expect(document.querySelectorAll(".quran-pair")).toHaveLength(104);
    expect(document.querySelectorAll(".block > .note")).toHaveLength(6);
    const renderedBlocks = new Map(
      [...document.querySelectorAll("[data-english-block]")].map((element) => [
        element.getAttribute("data-english-block"),
        element,
      ]),
    );
    for (const page of draft.pages)
      for (const [index, block] of page.blocks.entries()) {
        const element = renderedBlocks.get(`${page.sourcePage}:${index}`);
        const texts =
          block.items ??
          block.labels ??
          (block.type === "correction"
            ? [block.error, block.correct]
            : block.text
              ? [block.text]
              : block.description
                ? [block.description]
                : []);
        for (const text of texts) expect(element.textContent.replace(/\s+/g, " ")).toContain(text.replace(/\s+/g, " "));
        for (const entry of block.entries ?? [])
          expect(element.querySelector(`a[href="#${entry.targetUnitId}"]`)).not.toBeNull();
      }
    for (const pair of document.querySelectorAll(".quran-pair")) {
      expect(pair.querySelector('[lang="ar"][dir="rtl"]')?.textContent.trim()).toBeTruthy();
      expect(pair.querySelector('[lang="en"][dir="ltr"]')?.textContent.trim()).toBeTruthy();
      expect(pair.textContent).toContain("Saheeh International");
    }
    expect(document.querySelectorAll("script")).toHaveLength(0);
    expect(document.querySelector(".intro").textContent).toContain("independent acceptance remain open");
  });
});
