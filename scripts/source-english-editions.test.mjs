import { describe, it, expect } from "vitest";
import { gunzipSync } from "node:zlib";
import { JSDOM } from "jsdom";
import fs from "node:fs";
import {
  sourceEnglishDefinitions,
  compileSourceEnglishEdition,
  sourceEnglishHtml,
  sourceEnglishHash,
  sourceEnglishManifestPath,
  correctedEnglishDraft,
  englishReadingCorrectionsPath,
} from "./source-english-editions.mjs";

const clean = (value) => value.replace(/\s+/gu, " ").trim();
const linkedNotes = (document, element) =>
  [...element.querySelectorAll(".endnote-marker")].map((link) => {
    const note = document.getElementById(link.hash.slice(1));
    expect(note).not.toBeNull();
    expect(note.querySelector(`a[href="#${link.id}"]`)).not.toBeNull();
    return note;
  });
it("clarifies the English referent only with an exact unchanged original-Arabic witness", () => {
  const original = JSON.parse(fs.readFileSync("docs/learning/source-editions/umrah-full-english-draft.json"));
  const change = JSON.parse(fs.readFileSync(englishReadingCorrectionsPath)).changes.find(
    (change) => change.id === "english-umrah-p16-explicit-prophetic-referent",
  );
  const snapshot = JSON.stringify(original);
  const corrected = correctedEnglishDraft(original, [change]);
  expect(corrected.pages.find((page) => page.sourcePage === 16).blocks[3].text).toContain("the Prophet Muhammad");
  expect(JSON.stringify(original)).toBe(snapshot);
  for (const mutate of [
    (copy) => {
      copy.translationSource.block = 2;
    },
    (copy) => {
      copy.translationSource.blockSha256 = "changed";
    },
    (copy) => {
      copy.translationSource.sourceImageSha256 = "changed";
    },
    (copy) => {
      copy.translationSource.originalPdfSha256 = "changed";
    },
    (copy) => {
      copy.sourceIds = ["bukhari:1"];
    },
    (copy) => {
      copy.arabicCorrectionIds = ["invented"];
    },
  ]) {
    const copy = globalThis.structuredClone(change);
    mutate(copy);
    expect(() => correctedEnglishDraft(original, [copy])).toThrow();
  }
});
describe("complete source English reading editions", () => {
  it("binds installed review packs and saved PDFs to exact authoring and exporter inputs", () => {
    const manifest = JSON.parse(fs.readFileSync(sourceEnglishManifestPath));
    const runtime = JSON.parse(fs.readFileSync("docs/learning/source-editions/english-source-runtime.json"));
    expect(manifest.resources.map((resource) => resource.id)).toEqual(
      sourceEnglishDefinitions.map((definition) => definition.id),
    );
    for (const [file, hash] of Object.entries(manifest.inputs))
      expect(sourceEnglishHash(fs.readFileSync(file))).toBe(hash);
    for (const resource of manifest.resources) {
      const definition = sourceEnglishDefinitions.find((item) => item.id === resource.id);
      expect(sourceEnglishHash(fs.readFileSync(resource.authoringFile))).toBe(resource.authoringSha256);
      expect(sourceEnglishHash(compileSourceEnglishEdition(definition).bytes)).toBe(resource.pack.sha256);
      const installed = runtime.find((item) => item.id === resource.id);
      expect(installed.pack[0]).toBe(resource.pack.sha256);
      for (const asset of [resource.pack, ...resource.images, ...Object.values(resource.pdfs)]) {
        const bytes = fs.readFileSync(`docs/learning/assets/${asset.path}`);
        expect(bytes.length).toBe(asset.bytes);
        expect(sourceEnglishHash(bytes)).toBe(asset.sha256);
      }
      for (const appearance of ["light", "dark", "navy"])
        expect(installed.pdfs[appearance][0]).toBe(resource.pdfs[appearance].sha256);
    }
  });
  it.each(sourceEnglishDefinitions)("preserves every authored field and Quran pair in $id", (definition) => {
    const edition = compileSourceEnglishEdition(definition);
    expect([...edition.bytes.subarray(0, 10)]).toEqual([31, 139, 8, 0, 0, 0, 0, 0, 2, 255]);
    expect(JSON.parse(gunzipSync(edition.bytes))).toEqual(edition.pack);
    expect(edition.pack.language).toBe("en");
    expect(edition.pack.units).toHaveLength(definition.pages);
    expect(edition.draft).toEqual(JSON.parse(fs.readFileSync(edition.file)));
    for (const page of edition.readingDraft.pages) {
      const unit = edition.pack.units.find((item) => item.sourcePage === page.sourcePage);
      expect(unit.id).toBe(`p-${page.sourcePage}`);
      for (const block of page.blocks) {
        const fields = [
          block.text,
          block.description,
          block.error,
          block.correct,
          ...(block.items ?? []),
          ...(block.labels ?? []),
          ...(block.entries?.map((entry) => entry.label) ?? []),
        ].filter(Boolean);
        for (const text of fields) expect(unit.text).toContain(clean(text));
        if (block.translationNote) {
          const placement = edition.annotationPlacements.find(
            (item) => item.sourcePage === page.sourcePage && page.blocks[item.block] === block,
          );
          const noteUnit = edition.pack.units.find((item) => item.sourcePage === placement.afterSourcePage);
          expect(noteUnit.text).toContain(clean(block.translationNote));
        }
      }
      for (const pair of edition.report.quranPairs.filter((pair) => pair.sourcePage === page.sourcePage)) {
        expect(unit.text).toContain(clean(pair.arabic));
        expect(unit.text).toContain(clean(pair.english));
      }
    }
    expect(edition.pack.contents.every((entry) => edition.pack.units.some((unit) => unit.id === entry.unitId))).toBe(
      true,
    );
    expect(new Set(edition.pack.units.map((unit) => unit.id)).size).toBe(definition.pages);
  });
  it("binds corrected English to exact untouched source authoring and the matching Arabic route", () => {
    const draft = JSON.parse(fs.readFileSync("docs/learning/source-editions/al-mukhtar-english-draft.json"));
    const before = JSON.stringify(draft);
    const changes = JSON.parse(fs.readFileSync(englishReadingCorrectionsPath)).changes;
    const corrected = correctedEnglishDraft(draft, changes);
    expect(JSON.stringify(draft)).toBe(before);
    expect(corrected.pages.find((page) => page.sourcePage === 17).blocks[2].text).toContain("Or:");
    for (const mutate of [
      (copy) => {
        copy[0].beforeSha256 = "changed";
      },
      (copy) => {
        copy[0].arabicCorrectionIds = ["unknown"];
      },
      (copy) => {
        copy.push(copy[0]);
      },
      (copy) => {
        copy[0].arabicCorrectionIds = [];
      },
      (copy) => {
        copy[0].sourceIds = ["bukhari:1"];
      },
    ]) {
      const copy = globalThis.structuredClone(changes);
      mutate(copy);
      expect(() => correctedEnglishDraft(draft, copy)).toThrow();
    }
  });
  it("corrects one exactly bound list item while retaining all neighbouring formulas and original authoring", () => {
    const draft = JSON.parse(fs.readFileSync("docs/learning/source-editions/al-wird-an-nabawi-english-draft.json"));
    const before = JSON.stringify(draft);
    const change = JSON.parse(fs.readFileSync(englishReadingCorrectionsPath)).changes.find(
      (item) => item.id === "english-wird-tenfold-bukhari-wording",
    );
    const original = draft.pages.find((page) => page.sourcePage === 96).blocks[1].items;
    const corrected = correctedEnglishDraft(draft, [change]);
    const items = corrected.pages.find((page) => page.sourcePage === 96).blocks[1].items;
    expect(items).toEqual(original.map((item, index) => (index === 2 ? change.after : item)));
    expect(items[2]).toContain("Bukhari 6329");
    expect(items[2]).toContain("different counts");
    expect(JSON.stringify(draft)).toBe(before);
    for (const item of [-1, 0, 100, 2.5, "2", undefined]) {
      expect(() => correctedEnglishDraft(draft, [{ ...change, item }])).toThrow();
    }
    expect(() => correctedEnglishDraft(draft, [{ ...change, block: 0 }])).toThrow();
    expect(() => correctedEnglishDraft(draft, [{ ...change, beforeSha256: "changed" }])).toThrow();
    expect(() => correctedEnglishDraft(draft, [change, change])).toThrow();
  });
  it("carries complete corrected prayer wording and separate routes into English without unsupported counts", () => {
    const mukhtar = compileSourceEnglishEdition(sourceEnglishDefinitions[0]);
    const item = (number) =>
      mukhtar.readingDraft.pages
        .flatMap((page) => page.blocks)
        .filter((block) => block.number === number)
        .map((block) => block.text)
        .join(" ");
    expect(item(165)).toContain("two non-obligatory rak’ahs");
    expect(item(165)).toContain("make it easy for me and then bless it for me");
    expect(item(165)).toContain("content with it");
    expect(item(52)).toBe(
      "“O Allah, guide me and direct me aright.” [Sahih Muslim 2725a]. Or: “O Allah, I ask You for guidance and right direction.” [Sahih Muslim 2725b].",
    );
    for (const number of [176, 186, 195]) expect(item(number)).not.toMatch(/three times|minimum of completeness/iu);
    expect(item(155)).toContain("Sunan an-Nasai 1617");
    expect(item(174)).toContain("Sunan an-Nasai 1617");
    expect(item(132)).not.toContain("…");
    const rushd = mukhtar.readingChanges.find((change) => change.sourceIds.includes("ahmad:19992"));
    const visit = (node) => (typeof node === "string" ? [] : [node, ...node.children.flatMap(visit)]);
    const anchors = mukhtar.pack.units.flatMap((unit) => unit.nodes.flatMap(visit)).filter((node) => node.tag === "a");
    const source = [
      "docs/learning/audit/primary-source-snapshots-2026-11-29.json",
      "docs/learning/audit/supplementary-primary-sources-2026-11-29.json",
    ]
      .flatMap((file) => JSON.parse(fs.readFileSync(file)).records)
      .find((record) => record.id === "ahmad:19992");
    expect(rushd).toBeTruthy();
    expect(anchors.some((anchor) => anchor.href === source.url)).toBe(true);
    expect(anchors.some((anchor) => anchor.href === "https://sunnah.com/ahmad:19992")).toBe(false);
    const wird = compileSourceEnglishEdition(sourceEnglishDefinitions[1]);
    const witnessing = wird.readingDraft.pages.find((page) => page.sourcePage === 22).blocks[2].text;
    expect(witnessing).toContain("Al-Albani grades its chain weak");
    expect(witnessing).toContain("without specifying the half and three-quarter rewards");
    const thanksgiving = wird.readingDraft.pages.find((page) => page.sourcePage === 23).blocks[0].text;
    expect(thanksgiving).not.toContain("or to any of Your creation this morning");
    expect(thanksgiving).toContain("continuous numbering 4001");
    expect(wird.readingDraft.pages.find((page) => page.sourcePage === 118).blocks[3].text).toBe(
      "” Narrated by Muslim.",
    );
    expect(wird.readingDraft.pages.find((page) => page.sourcePage === 50).blocks[1].text).toContain(
      "performs ablution and prays",
    );
    expect(wird.readingDraft.pages.find((page) => page.sourcePage === 83).blocks[4].text).toContain(
      "rather than the text of one report",
    );
    const umrah = compileSourceEnglishEdition(sourceEnglishDefinitions[2]);
    const advice = umrah.readingDraft.pages.find((page) => page.sourcePage === 123).blocks;
    expect(advice[0].text).toContain("does not affirm a consensus of all four schools");
    expect(advice[3].text).toContain("silk, wine and musical instruments");
    expect(advice[3].text).toContain("Bukhari 952");
    expect(advice[3].text).toContain("not wording from either cited hadith");
    expect(umrah.readingDraft.pages.find((page) => page.sourcePage === 107).blocks[0].text).toBe(
      "“O Allah, guide me and direct me aright.” [Sahih Muslim 2725a]. Or: “O Allah, I ask You for guidance and right direction.” [Sahih Muslim 2725b].",
    );
    const document = new JSDOM(sourceEnglishHtml(umrah, "navy")).window.document;
    expect(
      linkedNotes(document, document.getElementById("p-107")).flatMap((note) => [
        ...note.querySelectorAll('aside p > a[href^="https://sunnah.com/muslim:2725"]'),
      ]),
    ).toHaveLength(2);
  });
  it("keeps editorial notes after complete cross-page readings and rejects changed continuation targets", () => {
    const mukhtar = compileSourceEnglishEdition(sourceEnglishDefinitions[0]);
    const document = new JSDOM(sourceEnglishHtml(mukhtar, "light")).window.document;
    const opening = document.getElementById("p-47");
    const continuation = document.getElementById("p-48");
    expect(opening.textContent).toContain("two non-obligatory");
    expect(opening.textContent).not.toContain("Restores ويسره");
    const closing = [...continuation.querySelectorAll("section")].find((section) =>
      section.textContent.includes("make me content with it"),
    );
    expect(
      linkedNotes(document, closing)
        .map((note) => note.textContent)
        .join(" "),
    ).toContain("Restores ويسره");
    expect(closing.textContent).not.toContain("Restores ويسره");
    expect(closing.querySelector("p:not(.metadata)").textContent).toContain("make me content with it");
    for (const number of [54, 72, 128, 165, 169, 170, 183, 206]) {
      const locations = mukhtar.readingDraft.pages
        .flatMap((page) => page.blocks.map((block, index) => ({ page, block, index })))
        .filter(({ block }) => block.number === number);
      const end = locations.at(-1);
      for (const position of locations)
        for (const note of mukhtar.annotationPlacements.filter(
          (p) => p.sourcePage === position.page.sourcePage && p.block === position.index,
        ))
          expect([note.afterSourcePage, note.afterBlock]).toEqual([end.page.sourcePage, end.index]);
    }
    const wird = compileSourceEnglishEdition(sourceEnglishDefinitions[1]);
    const wirdDocument = new JSDOM(sourceEnglishHtml(wird, "dark")).window.document;
    expect(wirdDocument.getElementById("p-113").textContent).not.toContain("Corrected العليم الحليم");
    const completed = wirdDocument.getElementById("p-114").querySelector("section");
    expect(completed.querySelector("p").textContent).toContain("Lord of the noble Throne");
    expect(
      linkedNotes(wirdDocument, completed)
        .map((note) => note.textContent)
        .join(" "),
    ).toContain("Corrected العليم الحليم");
    expect(completed.textContent).not.toContain("Corrected العليم الحليم");
    const changes = JSON.parse(fs.readFileSync(englishReadingCorrectionsPath)).changes;
    changes.find((c) => c.id === "english-wird-distress-greatness").annotationAfter.beforeSha256 = "changed";
    expect(() => correctedEnglishDraft(wird.draft, changes)).toThrow(/annotation continuation/);
    for (const definition of sourceEnglishDefinitions) {
      const edition =
        definition.id === mukhtar.definition.id
          ? mukhtar
          : definition.id === wird.definition.id
            ? wird
            : compileSourceEnglishEdition(definition);
      for (const placement of edition.annotationPlacements) {
        const block = edition.readingDraft.pages.find((p) => p.sourcePage === placement.sourcePage).blocks[
          placement.block
        ];
        const text = block.text ?? "";
        if ((text.match(/“/gu) ?? []).length > (text.match(/”/gu) ?? []).length)
          expect(placement.afterSourcePage > placement.sourcePage || placement.afterBlock > placement.block).toBe(true);
      }
    }
  });
  it("retains complete source artwork, semantic English/Arabic directions and bounded print layouts", () => {
    const edition = compileSourceEnglishEdition(sourceEnglishDefinitions[2]);
    expect(edition.images).toHaveLength(4);
    for (const appearance of ["light", "dark", "navy"]) {
      const document = new JSDOM(sourceEnglishHtml(edition, appearance)).window.document;
      expect(document.documentElement.lang).toBe("en");
      expect(document.querySelectorAll("main article")).toHaveLength(138);
      expect(document.querySelectorAll('blockquote[lang="ar"][dir="rtl"]')).toHaveLength(104);
      expect(document.querySelectorAll('blockquote[lang="en"][dir="ltr"]')).toHaveLength(104);
      expect(document.querySelectorAll("img")).toHaveLength(4);
      for (const anchor of document.querySelectorAll('a[href^="#"]'))
        expect(document.getElementById(anchor.hash.slice(1))).not.toBeNull();
      expect(document.querySelector("style").textContent).toContain("@page{size:A5");
    }
    expect(() => sourceEnglishHtml(edition, "unknown")).toThrow(/appearance/);
    expect(() => compileSourceEnglishEdition({ ...sourceEnglishDefinitions[0], pages: 63 })).toThrow(/Incomplete/);
  });
});
