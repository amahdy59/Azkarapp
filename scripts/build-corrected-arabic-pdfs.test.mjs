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
    expect(publicationReadingText("اللهم \u200cخير \u200cالمسألة")).toBe("اللهم خير المسألة");
    expect(publicationReadingText("دا\u200cخل")).toBe("دا\u200cخل");
    const clean = publicationReadingText(text);
    expect(publicationReadingRuns(clean).join("")).toBe(clean);
    expect(publicationReadingRuns(clean)).toEqual(["وَهُوَ عَلَى كُلِّ شَىْءٍ قَدِيرٌ.", " الْحَمْدُ لِلَّهِ،"]);
    const numbered = "أورده الضياء ١٢٨ (٤٠٠١ بالترقيم المتصل) من طريق ابن عنبسة عن ابن عباس،";
    expect(publicationReadingRuns(numbered)).toEqual([
      "أورده الضياء ",
      "١٢٨",
      " (",
      "٤٠٠١",
      " بالترقيم المتصل)",
      " من طريق ابن عنبسة عن ابن عباس،",
    ]);
    expect(publicationReadingRuns(numbered).join("")).toBe(numbered);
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
  it("retains measured cover attribution contrast and readable size in every devotional-book appearance", () => {
    const manifest = JSON.parse(fs.readFileSync(correctedPdfManifestPath));
    for (const id of ["al-mukhtar", "al-wird-an-nabawi"]) {
      const measurements = manifest.resources.find((resource) => resource.resourceId === id).coverLegibility;
      expect(measurements.map((entry) => entry.theme)).toEqual(["light", "dark", "navy"]);
      for (const entry of measurements) {
        expect(entry.minimumContrast).toBeGreaterThanOrEqual(4.5);
        expect(entry.minimumFontSizePx).toBeGreaterThanOrEqual(13.3);
      }
    }
  });
  it.each(arabicPdfResources())("includes the complete atomic readings and references for $id", async (resource) => {
    const result = await correctedArabicDocument(resource);
    const document = new JSDOM(result.html).window.document;
    // Inline-block edges otherwise discard the original spaces around isolated
    // reference numbers, joining Arabic words visually despite intact DOM text.
    for (const run of document.querySelectorAll(".source-corrected-reading > bdi"))
      expect(run.style.whiteSpace).toBe("pre-wrap");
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

  it("keeps Wird callouts beside their own reading instead of splitting later supplications", async () => {
    const resource = arabicPdfResources().find((resource) => resource.id === "al-wird-an-nabawi");
    const document = new JSDOM((await correctedArabicDocument(resource)).html).window.document;
    const reward = document.querySelector('.page[data-source-page="37"] aside.source-note-virtue');
    expect(reward.previousElementSibling.textContent).toContain("فَحَدَّثَنِيهِ");
    expect(reward.nextElementSibling.textContent).toContain("إِصْرًا");
    const travel = document.querySelector('.page[data-source-page="125"] aside.source-note-repeat');
    expect(travel.nextElementSibling.textContent).toContain("قَالَ ابْنُ جُرَيْجٍ");
    const repentance = document.querySelector('.page[data-source-page="32"] aside.source-note-repeat');
    expect(repentance.nextElementSibling.textContent).toContain("ويقترح المصنف");
    expect(repentance.nextElementSibling.textContent).toContain("لا سرد جميع هذه الصيغ في لفظ روايتي مسلم");
    expect(repentance.parentElement.lastElementChild.textContent).toContain("رَبِّ");
  });

  it("places Mukhtar editorial notes after the completed numbered reading", async () => {
    const resource = arabicPdfResources().find((resource) => resource.id === "al-mukhtar");
    const document = new JSDOM((await correctedArabicDocument(resource)).html).window.document;
    const opening = document.querySelector('.page[data-source-page="47"] .dua-card[data-recitation-number="165"]');
    expect(opening.nextElementSibling).toBeNull();
    const completed = document.querySelector('.page[data-source-page="48"] .dua-card');
    expect(completed.textContent.normalize("NFC")).toContain("ثُمَّ أَرْضِنِي بِهِ".normalize("NFC"));
    expect(completed.nextElementSibling.dataset.sourceNote).toBe("istikhara-restore-complete-bukhari");
    expect(document.querySelectorAll('[data-source-note="istikhara-restore-complete-bukhari"]')).toHaveLength(1);
    const groups = new Map(),
      lastCards = new Map();
    let number;
    for (const card of document.querySelectorAll(".dua-card")) {
      number = card.dataset.recitationNumber ?? number;
      groups.set(card, number);
      lastCards.set(number, card);
    }
    for (const note of document.querySelectorAll("[data-source-note]")) {
      let preceding = note.previousElementSibling;
      while (preceding && !preceding.matches(".dua-card")) preceding = preceding.previousElementSibling;
      if (preceding) expect(note.compareDocumentPosition(lastCards.get(groups.get(preceding))) & 4).toBe(0);
    }
  });

  it("keeps shared Wird continuation notes after the completed source paragraph", async () => {
    const resource = arabicPdfResources().find((resource) => resource.id === "al-wird-an-nabawi");
    const document = new JSDOM((await correctedArabicDocument(resource)).html).window.document;
    for (const [id, start, end] of [
      ["wird-distress-greatness", 113, 114],
      ["istikhara-restore-complete-bukhari", 123, 124],
      ["wird-leaving-home-identified-routes", 55, 56],
      ["wird-mosque-narrator-alternative", 61, 62],
    ]) {
      expect(document.querySelector(`.page[data-source-page="${start}"] [data-source-note="${id}"]`)).toBeNull();
      expect(
        document.querySelector(`.page[data-source-page="${end}"] .book-flow p`).nextElementSibling.dataset.sourceNote,
      ).toBe(id);
    }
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
