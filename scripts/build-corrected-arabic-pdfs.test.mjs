import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import {
  arabicPdfResources,
  correctedArabicDocument,
  correctedPdfManifestPath,
  publicationReadingText,
  publicationReadingRuns,
} from "./build-corrected-arabic-pdfs.mjs";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";

const editorial = loadTypeScriptModule("src/app/learning/editorialCodec.ts").decodeLearningEditorialData(
  gunzipSync(fs.readFileSync("src/app/learning/editorialData.runtime.bin")),
);
const normalize = (text) => publicationReadingText(text).replace(/\s+/g, " ").trim();
const textOf = (node) => (typeof node === "string" ? node : node.children.map(textOf).join(""));

describe("Arabic PDF and digital-reader correction parity", () => {
  it("delegates bidi formatting to RTL HTML without changing any letter, vowel or punctuation", () => {
    const text = "وَهُوَ عَلَى كُلِّ شَىْءٍ قَدِيرٌ\u200f.\u200f الْحَمْدُ لِلَّهِ،";
    expect(publicationReadingText(text)).toBe("وَهُوَ عَلَى كُلِّ شَىْءٍ قَدِيرٌ. الْحَمْدُ لِلَّهِ،");
    const clean = publicationReadingText(text);
    expect(publicationReadingRuns(clean).join("")).toBe(clean);
    expect(publicationReadingRuns(clean)).toEqual(["وَهُوَ عَلَى كُلِّ شَىْءٍ قَدِيرٌ.", " الْحَمْدُ لِلَّهِ،"]);
  });
  it("publishes the verified PDF set without changing its reading-pack identity", () => {
    const manifest = JSON.parse(fs.readFileSync(correctedPdfManifestPath));
    expect(manifest.originalsUnchanged).toBe(true);
    expect(manifest.resources).toHaveLength(4);
    for (const item of manifest.resources) {
      const resource = arabicPdfResources().find((resource) => resource.id === item.resourceId);
      expect(resource.pack.sha256).toBe(item.packSha256);
      expect(resource.pdfs).toEqual(item.pdfs);
    }
  });
  it.each(arabicPdfResources())("includes the complete atomic readings and references for $id", async (resource) => {
    const result = await correctedArabicDocument(resource);
    const document = new JSDOM(result.html).window.document;
    const original = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${resource.pack.path}`)));
    const snapshot = JSON.stringify(original);
    const { applyLearningReadingCorrections } = loadTypeScriptModule("src/app/learning/readingCorrections.ts");
    const corrected = applyLearningReadingCorrections(original, resource, editorial);
    const body = normalize(document.body.textContent);
    const edits = editorial.corrections.resources
      .filter(([id, digest]) => id === resource.id && digest === resource.pack.sha256)
      .flatMap(([, , changes]) => changes);
    expect(result.corrections).toHaveLength(edits.length);
    for (const [unitId, nodePath] of edits) {
      let target = { children: corrected.units.find((unit) => unit.id === unitId).nodes };
      for (const index of nodePath) target = target.children[index];
      expect(body).toContain(normalize(textOf(target)));
    }
    for (const id of result.sourceNotes) {
      const note = editorial.notes.find((note) => note.id === id);
      expect(document.querySelector(`[data-source-note="${id}"]`)?.textContent).toContain(note.explanation.ar);
      for (const reference of note.references)
        expect([...document.querySelectorAll("a[href]")].some((a) => a.href === reference.url)).toBe(true);
    }
    expect(JSON.stringify(original)).toBe(snapshot);
    expect(result.packSha256).toBe(resource.pack.sha256);
    expect(document.querySelectorAll("script")).toHaveLength(0);
    expect(document.body.classList.contains("pdf-corrected-edition")).toBe(true);
    for (const reference of document.querySelectorAll(".corrected-source-references a"))
      expect(reference.querySelector('bdi[dir="ltr"]')?.textContent).toBeTruthy();
  });

  it("refuses stale source bytes and an incomplete correction set before exporting any continuation", async () => {
    const resource = arabicPdfResources()[0];
    await expect(
      correctedArabicDocument({ ...resource, pack: { ...resource.pack, sha256: "changed" } }),
    ).rejects.toThrow(/Changed publication pack/);
    const stale = globalThis.structuredClone(editorial);
    stale.corrections.resources.find(([id]) => id === resource.id)[2][0][2] = "Changed source wording";
    await expect(correctedArabicDocument(resource, "light", { editorial: stale })).rejects.toThrow(
      /correction set rejected/,
    );
  });

  it("uses the identical canonical corrected text in light, dark and navy Umrah PDFs", async () => {
    const resource = arabicPdfResources().find((resource) => resource.id === "dalil-al-mutamir");
    const texts = [];
    for (const theme of ["light", "dark", "navy"]) {
      const result = await correctedArabicDocument(resource, theme);
      const document = new JSDOM(result.html).window.document;
      expect(document.documentElement.dataset.edition).toBe(theme);
      texts.push(normalize(document.body.textContent));
    }
    expect(texts[1]).toBe(texts[0]);
    expect(texts[2]).toBe(texts[0]);
  });
});
