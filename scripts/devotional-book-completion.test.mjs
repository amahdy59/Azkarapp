import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { expect, it } from "vitest";
import { projectCurrentBookPack } from "./audit-current-book-readings.mjs";
import { compileSourceEnglishEdition, sourceEnglishDefinitions } from "./source-english-editions.mjs";
import { buildLearningSourceNotes } from "./prepare-learning-source-notes.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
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
