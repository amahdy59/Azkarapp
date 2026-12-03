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
      const hierarchy = manifest.resources.find((resource) => resource.resourceId === id).readingHierarchy;
      expect(hierarchy.map((entry) => entry.theme)).toEqual(["light", "dark", "navy"]);
      for (const entry of hierarchy) {
        expect(entry.allReadingsFitPrintedPage).toBe(true);
        expect(entry.fontFamily).toBe("CorrectedArabic, serif");
        expect(entry.unboxedSupportingNotes).toBeGreaterThan(0);
        expect(entry.plainReadingGroups).toBeGreaterThan(0);
        expect(entry.completeReadings).toBe(entry.visibleReadingSurfaces + entry.plainReadingGroups);
      }
    }
  });
  it.each(arabicPdfResources())("includes the complete atomic readings and references for $id", async (resource) => {
    const result = await correctedArabicDocument(resource);
    const document = new JSDOM(result.html).window.document;
    // Inline-block edges otherwise discard the original spaces around isolated
    // reference numbers, joining Arabic words visually despite intact DOM text.
    for (const reading of document.querySelectorAll(".source-corrected-reading"))
      for (const run of reading.querySelectorAll(":scope > bdi"))
        expect(run.style.whiteSpace).toBe(/[0-9٠-٩]/u.test(reading.textContent) ? "pre-wrap" : "");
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
    const reward = [...document.querySelectorAll("aside.source-note-virtue")].find((note) =>
      note.textContent.includes("كَفَتَاهُ"),
    );
    const flow = [...document.querySelectorAll(".book-flow > *")];
    expect(flow[flow.indexOf(reward) - 1].textContent).toContain("فَحَدَّثَنِيهِ");
    expect(reward.nextElementSibling.textContent).toContain("إِصْرًا");
    const travel = document.querySelector('.page[data-source-page="125"] aside.source-note-repeat');
    expect(travel.nextElementSibling.textContent).toContain("قَالَ ابْنُ جُرَيْجٍ");
    const repentance = [...document.querySelectorAll("aside.source-note-repeat")].find((note) =>
      note.textContent.includes("مِائَةَ مَرَّةٍ"),
    );
    expect(repentance.previousElementSibling.textContent).toContain("لَيُغَانُ");
    const recommendation = [...document.querySelectorAll(".publication-dua-card")].find((card) =>
      card.textContent.includes("ويقترح المصنف"),
    );
    expect(recommendation.textContent).toContain("وهذا تطبيقه العملي");
    expect(recommendation.textContent).toContain("أَوْ غَيْرِهَا مِنْ صِيَغِ الاسْتِغْفَارِ");
    expect(recommendation.dataset.readingSurface).toBe("false");
    const repentanceReading = [...document.querySelectorAll(".publication-dua-card")].find((card) =>
      card.textContent.includes("لَيُغَانُ"),
    );
    expect(repentanceReading.textContent).toContain("تُوبُوا إِلَى اللَّهِ");
  });

  it.each(["al-mukhtar", "al-wird-an-nabawi"])("reserves visible surfaces for authored readings in %s", async (id) => {
    const resource = arabicPdfResources().find((resource) => resource.id === id);
    const document = new JSDOM((await correctedArabicDocument(resource)).html).window.document;
    expect(document.body.dataset.devotionalPublication).toBe("true");
    expect(document.querySelectorAll('[data-reading-surface="false"]').length).toBeGreaterThan(0);
    for (const card of document.querySelectorAll('[data-reading-surface="true"]')) {
      expect(
        Boolean(card.dataset.recitationNumber || card.querySelector(".quran-quote") || card.textContent.includes("«")),
      ).toBe(true);
      expect(card.dataset.completeReading).toBe("true");
      expect(card.querySelector(".corrected-source-references")).toBeNull();
    }
  });

  it("places Mukhtar editorial notes after the completed numbered reading", async () => {
    const resource = arabicPdfResources().find((resource) => resource.id === "al-mukhtar");
    const document = new JSDOM((await correctedArabicDocument(resource)).html).window.document;
    const opening = document.querySelector('.page[data-source-page="47"] .dua-card[data-recitation-number="165"]');
    const completed = opening;
    expect(completed.textContent.normalize("NFC")).toContain("ثُمَّ أَرْضِنِي بِهِ".normalize("NFC"));
    expect(completed.nextElementSibling.dataset.sourceNote).toBe("istikhara-restore-complete-bukhari");
    expect(document.querySelectorAll('[data-source-note="istikhara-restore-complete-bukhari"]')).toHaveLength(1);
    const groups = new Map(),
      lastCards = new Map();
    for (const card of document.querySelectorAll(".dua-card")) {
      const number = card.dataset.recitationNumber;
      if (!number) continue;
      groups.set(card, number);
      lastCards.set(number, card);
    }
    for (const note of document.querySelectorAll("[data-source-note]")) {
      let preceding = note.previousElementSibling;
      while (preceding && !preceding.matches(".dua-card")) preceding = preceding.previousElementSibling;
      if (preceding?.dataset.recitationNumber)
        expect(note.compareDocumentPosition(lastCards.get(groups.get(preceding))) & 4).toBe(0);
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
      const note = document.querySelector(`[data-source-note="${id}"]`);
      let card = note.previousElementSibling;
      while (card && !card.matches(".publication-dua-card")) card = card.previousElementSibling;
      expect(card).toBeTruthy();
      expect(Number(card.dataset.sourceStart)).toBeLessThanOrEqual(start);
      expect(Number(card.dataset.sourceEnd)).toBeGreaterThanOrEqual(end);
      expect(card.contains(note)).toBe(false);
    }
  });

  it("keeps the funeral prayer and Quran continuations inside their complete reading groups", async () => {
    const resource = arabicPdfResources().find((resource) => resource.id === "al-wird-an-nabawi");
    const document = new JSDOM((await correctedArabicDocument(resource)).html).window.document;
    for (const [start, end] of [
      [36, 37],
      [96, 97],
      [129, 130],
    ]) {
      const reading = document.querySelector(`[data-source-start="${start}"][data-source-end="${end}"]`);
      expect(reading).toBeTruthy();
      expect(reading.dataset.completeReading).toBe("true");
      expect(reading.querySelector(`[data-original-source-page="${end}"]`)).toBeTruthy();
      expect(reading.querySelector(".source-note,.corrected-source-references")).toBeNull();
      if (start !== 129) expect(reading.querySelectorAll(".quran-quote").length).toBeGreaterThanOrEqual(2);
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
