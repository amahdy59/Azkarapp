import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { URL } from "node:url";
import { expect, it } from "vitest";
import { projectCurrentBookPack } from "./audit-current-book-readings.mjs";
import { compileSourceEnglishEdition, sourceEnglishDefinitions } from "./source-english-editions.mjs";
import { buildLearningSourceNotes } from "./prepare-learning-source-notes.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

it("binds the additional commentary and route comparisons to the bilingual pages actually reviewed", () => {
  const reading = read("docs/learning/audit/bilingual-book-reading-review-2026-12-03.json");
  const evidence = read("docs/learning/audit/additional-book-source-comparisons-2026-12-03.json");
  expect(evidence.checks).toHaveLength(10);
  expect(new Set(evidence.checks.map((check) => check.id)).size).toBe(10);
  for (const check of evidence.checks) {
    expect(check.independentAcceptance).toBe(false);
    expect(check.comparison.trim()).not.toBe("");
    expect(check.urls.every((url) => new URL(url).protocol === "https:")).toBe(true);
    expect(check.targets.map((target) => target.sourcePage)).toEqual(check.pages);
    for (const target of check.targets) {
      const page = reading.books
        .find((book) => book.resourceId === check.resourceId)
        .pages.find((page) => page.sourcePage === target.sourcePage);
      expect(target.arabicTextSha256).toBe(page.arabicTextSha256);
      expect(target.englishTextSha256).toBe(page.englishTextSha256);
    }
  }
});

it("binds every reviewed bilingual page and authoring block without promoting scoped references to acceptance", () => {
  const review = read("docs/learning/audit/bilingual-book-reading-review-2026-12-03.json");
  const hash = (value) => createHash("sha256").update(value).digest("hex");
  expect(review.summary).toEqual({
    originalPages: 201,
    languageUnits: 402,
    bilingualEditorialPassComplete: true,
    wholeBookReferenceAcceptance: false,
  });
  expect(review.books.map((book) => book.resourceId)).toEqual(["al-mukhtar", "al-wird-an-nabawi"]);
  expect(review.remainingReferenceScope.length).toBeGreaterThan(0);
  for (const book of review.books) {
    const resource = read("src/app/learning/catalogue.json").find((item) => item.id === book.resourceId);
    const original = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${resource.pack.path}`)));
    const current = projectCurrentBookPack(
      original,
      resource,
      read("src/app/learning/readingCorrections.json").changes,
    );
    const english = compileSourceEnglishEdition(sourceEnglishDefinitions.find((item) => item.id === resource.id));
    expect(book.independentAcceptance).toBe(false);
    expect(book.pages).toHaveLength(book.originalPages);
    book.pages.forEach((page, index) => {
      expect(page.sourcePage).toBe(index + 1);
      expect(page.unitId).toBe(`p-${index + 1}`);
      expect(page.observation.trim()).not.toBe("");
      // Full unit.text includes narrator/reference/list nodes omitted by the
      // historical paragraph-only inventory.
      expect(page.arabicTextSha256).toBe(hash(current.units[index].text));
      expect(page.englishTextSha256).toBe(hash(english.pack.units[index].text));
      expect(page.englishBlocks).toEqual(
        english.readingDraft.pages[index].blocks.map((block, index) => ({
          index,
          type: block.type,
          sha256: hash(JSON.stringify(block)),
        })),
      );
    });
  }
});
it("closes the introduction narrator and Safa sequence in both corrected reading languages", () => {
  const changes = read("src/app/learning/readingCorrections.json").changes;
  const resource = read("src/app/learning/catalogue.json").find((item) => item.id === "al-mukhtar");
  const original = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${resource.pack.path}`)));
  const snapshot = JSON.stringify(original);
  const current = projectCurrentBookPack(original, resource, changes);
  const introduction = current.units.find((unit) => unit.id === "p-6").text;
  expect(introduction).toContain("وَعَنْ أَبِي هُرَيْرَةَ");
  expect(introduction).toContain("حسن غريب، وحكم دار السلام المعروض: ضعيف");
  expect(introduction).not.toContain("وَعَنْهُ");
  const safa = current.units.find((unit) => unit.id === "p-62").text;
  expect(safa).toContain("ثَلَاثَ مَرَّاتٍ");
  expect(safa).toContain("الدُّعَاءُ بَيْنَ ذَلِكَ");
  expect(safa).not.toContain("مِنْ غَيْرِ دُعَاءٍ");
  expect(JSON.stringify(original)).toBe(snapshot);
  const english = compileSourceEnglishEdition(sourceEnglishDefinitions.find((item) => item.id === resource.id));
  const p18 = english.pack.units.find((unit) => unit.id === "p-18");
  expect(p18.text.match(/Restores the continuous prayer in Abu Dawud 1425/g)).toHaveLength(1);
  expect(english.pack.units.find((unit) => unit.id === "p-6").text).toContain("Abu Hurayrah");
  expect(english.pack.units.find((unit) => unit.id === "p-62").text).toContain("Repeat this remembrance three times");
  const englishSafa = english.pack.units.find((unit) => unit.id === "p-62").text;
  for (const clause of [
    "face the Qibla on Safa",
    "There is no deity except Allah alone, without partner.",
    "His is the dominion and to Him belongs all praise",
    "He fulfilled His promise, supported His servant and defeated the confederates alone.",
    "Then supplicate as you wish, raising your hands.",
    "making supplication between the repetitions",
  ])
    expect(englishSafa).toContain(clause);
  expect(englishSafa.indexOf("He fulfilled His promise")).toBeLessThan(
    englishSafa.indexOf("Repeat this remembrance three times"),
  );
  expect(english.pack.units.find((unit) => unit.id === "p-62").text).not.toContain("without a supplication");
  expect(english.pack.units.find((unit) => unit.id === "p-56").text).toContain(
    "“My Lord, forgive me.” [Sunan Abi Dawud 874]",
  );
  expect(english.pack.units.find((unit) => unit.id === "p-56").text).not.toContain(
    "“My Lord, forgive me.” [Sahih Muslim 772]",
  );
  const notes = buildLearningSourceNotes().notes;
  for (const [id, unitId, url] of [
    ["mukhtar-introduction-honoured-dua-narrator", "p-6", "https://sunnah.com/tirmidhi:3370"],
    ["mukhtar-safa-three-remembrances", "p-62", "https://sunnah.com/muslim:1218a"],
  ]) {
    const note = notes.find((item) => item.id === id);
    expect(note.bindings).toContainEqual({ resourceId: resource.id, unitId, packSha256: resource.pack.sha256 });
    expect(note.references.some((reference) => reference.url === url)).toBe(true);
  }
});

it("distinguishes the compiler's daily recommendation and critical assessments in both Wird languages", () => {
  const resource = read("src/app/learning/catalogue.json").find((item) => item.id === "al-wird-an-nabawi");
  const original = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${resource.pack.path}`)));
  const current = projectCurrentBookPack(original, resource, read("src/app/learning/readingCorrections.json").changes);
  const english = compileSourceEnglishEdition(sourceEnglishDefinitions.find((item) => item.id === resource.id));
  const ar = (page) => current.units.find((unit) => unit.sourcePage === page).text;
  const en = (page) => english.pack.units.find((unit) => unit.sourcePage === page).text;
  expect(ar(32)).toContain("ويقترح المصنف");
  expect(ar(32)).toContain("مائة مرة");
  expect(ar(32)).toContain("أَسْتَغْفِرُ اللَّهَ");
  expect(ar(32)).toContain("أَوْ «رَبِّ");
  expect(en(32)).toContain("the compiler recommends");
  expect(en(32)).toContain("a hundred times");
  expect(en(33)).toContain("or other formulas for seeking forgiveness");
  expect(en(32)).not.toContain("The prophetic daily devotion, then, is to say");
  expect(en(33)).toContain("these two reports do not list each formula");
  expect(ar(23)).toContain("الضياء في المختارة ١٢٨");
  expect(en(23)).toContain("continuous numbering 4001");
  expect(en(23)).toContain("Ibn Ghannam");
  expect(en(23)).not.toContain("verification of that attribution remains separate");
  expect(ar(130)).toContain("العلل لابن أبي حاتم ٤٧٢");
  expect(en(130)).toContain("Each assessment is attributed to its author");
  expect(en(130)).toContain("Yazid ibn Abd Allah ibn Rukanah");
  expect(ar(96)).toContain("البخاري ٦٣٢٩ بهذا العدد");
  expect(en(96)).toContain("Sahih al-Bukhari 6329; this tenfold wording");
  expect(en(96)).toContain("Muslim 595a–b has different counts");
});
