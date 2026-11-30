import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { loadRestoredMukhtar } from "../docs/external-sources/book-content.mjs";
import { mukhtarSourceHeadings } from "../docs/external-sources/mukhtar-source-headings.mjs";

const ledger = JSON.parse(fs.readFileSync("docs/external-sources/mukhtar-source-headings.json", "utf8"));
const number = (text) => Number(text.replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit)));

describe("Al-Mukhtar printed heading boundaries", () => {
  it("keeps the numbered comparison tied to its exact sources without turning extraction matches into approval", () => {
    const comparison = JSON.parse(
      fs.readFileSync("docs/learning/audit/mukhtar-numbered-reconciliation-2026-11-29.json", "utf8"),
    );
    const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
    for (const input of comparison.inputs) expect(digest(fs.readFileSync(input.file))).toBe(input.sha256);
    expect(comparison.items.map((item) => item.number)).toEqual(Array.from({ length: 207 }, (_, i) => i + 1));
    expect(comparison.status).toContain("independent-reference-and-diacritic-review-pending");
    const inspected = comparison.items.filter((item) => item.originalPagesInspected);
    expect(inspected.map((item) => item.number)).toEqual([1, 55, 70, 92, 93, 108, 174, 176, 177, 179, 180, 186, 195]);
    for (const item of comparison.items) {
      expect(item.independentPrimaryReferenceReview).toBe("not-established-by-this-comparison");
      if (item.bodyDisposition === "normalized-extraction-match") expect(item.sourceBody).toBe(item.readerBody);
      else if (item.bodyDisposition === "extraction-spacing")
        expect(item.sourceBody.replaceAll(" ", "")).toBe(item.readerBody.replaceAll(" ", ""));
      else {
        expect(item.finding.length).toBeGreaterThan(40);
        for (const page of item.originalPagesInspected)
          expect(comparison.sourceImages.some((image) => image.page === page)).toBe(true);
      }
    }
    for (const image of comparison.sourceImages) expect(image.sha256).toMatch(/^[a-f0-9]{64}$/);
    expect(
      comparison.items
        .filter((item) => item.collectionLabelDisposition !== "candidate-labels-present")
        .map((item) => item.number),
    ).toEqual([57, 90]);
  });

  it("pins the 18 compared headings to the original PDF and exact restored input", () => {
    const original = fs.readFileSync(`docs/learning/assets/${ledger.originalPdfSha256}.pdf`);
    expect(createHash("sha256").update(original).digest("hex")).toBe(ledger.originalPdfSha256);
    expect(ledger.pages).toHaveLength(17);
    expect(ledger.pages.flatMap((page) => page.headings)).toHaveLength(18);
    const records = loadRestoredMukhtar().records;
    for (const entry of ledger.pages) {
      const record = records.find((page) => page.page === entry.page);
      expect(mukhtarSourceHeadings(record)).toEqual(entry.headings);
      expect(() => mukhtarSourceHeadings({ ...record, lines: ["changed"] })).toThrow(/Changed heading input/);
    }
  });

  for (const theme of ["light", "dark", "navy"]) {
    it(`keeps headings outside recitations, at the printed boundaries, in ${theme}`, () => {
      const document = new JSDOM(
        fs.readFileSync(`docs/external-sources/book1_al_mukhtar/al_mukhtar_${theme}.html`, "utf8"),
      ).window.document;
      expect([...document.querySelectorAll(".dua-num-pill")].map((element) => number(element.textContent))).toEqual(
        Array.from({ length: 207 }, (_, index) => index + 1),
      );
      expect(document.querySelectorAll(".dua-card .source-heading")).toHaveLength(0);
      for (const sheet of document.querySelectorAll(".page")) {
        expect(sheet.querySelector(".book-flow")?.lastElementChild?.matches(".source-heading")).not.toBe(true);
      }
      for (const entry of ledger.pages) {
        const pages = [...document.querySelectorAll(`.page[data-source-page='${entry.page}']`)];
        expect(
          pages.flatMap((page) => [...page.querySelectorAll(".source-heading")].map((h) => h.textContent.trim())),
        ).toEqual(entry.headings.map((heading) => heading.title));
      }
      for (const [page, before, after] of [
        [15, 40, 41],
        [16, 46, 47],
        [47, 164, 165],
        [53, 181, 182],
        [56, 194, 195],
      ]) {
        const elements = [
          ...document.querySelectorAll(
            `.page[data-source-page='${page}'] .dua-num-pill, .page[data-source-page='${page}'] .source-heading`,
          ),
        ];
        const previous = elements.findIndex((element) => number(element.textContent) === before);
        const next = elements.findIndex((element) => number(element.textContent) === after);
        expect(previous).toBeGreaterThanOrEqual(0);
        expect(elements.slice(previous + 1, next).some((element) => element.matches("h2"))).toBe(true);
      }
      // Item 68 starts on p23; its unnumbered continuation must remain before
      // the p24 heading, with item 69 after it.
      const continuation = document.querySelector(".page[data-source-page='24'] .dua-card");
      const heading = document.querySelector(".page[data-source-page='24'] .source-heading");
      const next = document.querySelector(".page[data-source-page='24'] [data-recitation-number='69']");
      expect(continuation.querySelector(".dua-num-pill")).toBeNull();
      expect(continuation.compareDocumentPosition(heading) & 4).toBe(4);
      expect(heading.compareDocumentPosition(next) & 4).toBe(4);
    });
  }

  it("carries every restored heading into the native pack without changing page identities", () => {
    const catalogue = JSON.parse(fs.readFileSync("src/app/learning/catalogue.json", "utf8"));
    const resource = catalogue.find((item) => item.id === "al-mukhtar" && item.language === "ar");
    const pack = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${resource.pack.path}`)));
    expect(pack.units.map((unit) => unit.id)).toEqual(Array.from({ length: 64 }, (_, index) => `p-${index + 1}`));
    for (const entry of ledger.pages) {
      const unit = pack.units.find((unit) => unit.id === `p-${entry.page}`);
      for (const heading of entry.headings) expect(unit.text).toContain(heading.title);
    }
  });

  it("keeps continued recitations intact, reference lines after the text and the p29 footnote outside it", () => {
    const document = new JSDOM(fs.readFileSync("docs/external-sources/book1_al_mukhtar/al_mukhtar_light.html", "utf8"))
      .window.document;
    const plain = (text) =>
      text
        .normalize("NFC")
        .replace(/[\u064b-\u065f\u0670ـ]/g, "")
        .replace(/\s+/g, " ");
    const continuation = document.querySelector(".page[data-source-page='56'] .dua-card");
    expect(continuation.querySelector(".narrator-line")).toBeNull();
    expect(plain(continuation.querySelector(".dua-text").textContent)).toContain(
      "وعن شمالي نورا، وأمامي نورا، وخلفي نورا، وفوقي نورا، وتحتي نورا، واجعل لي",
    );
    const page29 = document.querySelector(".page[data-source-page='29']");
    expect(plain(page29.querySelector("[data-recitation-number='92'] .dua-text").textContent)).toContain(
      "اللهم كن لي جارا من شرهم، جل ثناؤك",
    );
    expect(plain(page29.querySelector(".source-note").textContent)).toContain("ويسميه");
    expect(plain(page29.querySelector("[data-recitation-number='92'] .dua-text").textContent)).not.toContain("ويسميه");
    expect(
      plain(document.querySelector(".page[data-source-page='50'] [data-recitation-number='170']").textContent),
    ).toContain("ومن فيهن» - أنت الحق");
    for (const number of [74, 174])
      expect(document.querySelector(`[data-recitation-number='${number}']`).textContent).toContain("ﷺ");
    for (const reference of document.querySelectorAll(".dua-card > .takhrij-inline")) {
      expect(reference.previousElementSibling.matches(".dua-text")).toBe(true);
    }
    expect(document.querySelectorAll(".dua-card-header .takhrij-inline")).toHaveLength(0);
  });
});
