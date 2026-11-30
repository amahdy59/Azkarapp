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
} from "./source-english-editions.mjs";

const clean = (value) => value.replace(/\s+/gu, " ").trim();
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
    for (const page of edition.draft.pages) {
      const unit = edition.pack.units.find((item) => item.sourcePage === page.sourcePage);
      expect(unit.id).toBe(`p-${page.sourcePage}`);
      for (const block of page.blocks) {
        const fields = [
          block.text,
          block.description,
          block.error,
          block.correct,
          block.translationNote,
          ...(block.items ?? []),
          ...(block.labels ?? []),
          ...(block.entries?.map((entry) => entry.label) ?? []),
        ].filter(Boolean);
        for (const text of fields) expect(unit.text).toContain(clean(text));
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
