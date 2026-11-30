import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { expect, it } from "vitest";
import changes from "./readingCorrections.json";
import notes from "./sourceNotes.json";
import type { LearningEditorialData } from "./editorialData";
import { applyLearningReadingCorrections } from "./readingCorrections";
import { decodeLearningEditorialData } from "./editorialCodec";
import type { LearningPack, LearningResource } from "./types";

const sourceUrls = new Map<string, string>(
  Object.entries(
    JSON.parse(fs.readFileSync("docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json", "utf8")) as Record<
      string,
      { url: string }
    >,
  ).map(([id, source]) => [id, source.url]),
);
for (const file of ["primary-source-snapshots", "supplementary-primary-sources"]) {
  const sources = JSON.parse(fs.readFileSync(`docs/learning/audit/${file}-2026-11-29.json`, "utf8")) as {
    records: { id: string; url: string }[];
  };
  for (const source of sources.records) sourceUrls.set(source.id, source.url);
}
for (const source of JSON.parse(fs.readFileSync("docs/learning/audit/original-source-excerpts-2026-11-30.json", "utf8"))
  .records)
  sourceUrls.set(source.id, source.url);

const resource = (id: string, sha256: string) => ({ id, language: "ar", pack: { sha256 } }) as LearningResource;
const editorial: LearningEditorialData = decodeLearningEditorialData(
  gunzipSync(fs.readFileSync("src/app/learning/editorialData.runtime.bin")),
);

it("completes the abridged Umrah dua with the intact identified primary route", () => {
  const change = changes.changes.find((change) => change.id === "complete-umrah-comprehensive-dua-ibnmajah-3846")!;
  expect(change.resourceId).toBe("dalil-al-mutamir");
  expect(change.unitId).toBe("p-15");
  expect(change.sourceIds).toEqual(["ibnmajah:3846"]);
  expect(change.before).not.toContain("الْجَنَّةَ");
  expect(change.after).toContain("اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ");
  expect(change.after).toContain("وَأَعُوذُ بِكَ مِنَ النَّارِ");
  expect(change.after).toMatch(/خَيْرًا$/);
  const corrected = applyLearningReadingCorrections(
    load(change.resourceId, change.packSha256),
    resource(change.resourceId, change.packSha256),
    editorial,
  );
  expect(corrected.units.find((unit) => unit.id === "p-15")!.text).toContain(change.after);
});
function load(id: string, sha256: string): LearningPack {
  const pack = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${sha256}.bin`)).toString()) as LearningPack;
  expect(pack.resourceId).toBe(id);
  return pack;
}
it("applies exact sourced readings and attribution fixes while retaining immutable originals", () => {
  const resources = [...new Map(changes.changes.map((change) => [change.resourceId, change.packSha256])).entries()];
  for (const [id, digest] of resources) {
    const original = load(id, digest);
    const before = JSON.stringify(original);
    const corrected = applyLearningReadingCorrections(original, resource(id, digest), editorial);
    expect(JSON.stringify(original)).toBe(before);
    expect(corrected.contents).toEqual(original.contents);
    expect(corrected.units.map((unit) => unit.id)).toEqual(original.units.map((unit) => unit.id));
    for (const change of changes.changes.filter((change) => change.resourceId === id)) {
      expect(corrected.units.find((unit) => unit.id === change.unitId)!.text).toContain(change.after.trim());
      const note = notes.find((note) => note.id === change.sourceNoteId)!;
      expect(note).toBeDefined();
      expect(note.bindings).toContainEqual({ resourceId: id, unitId: change.unitId, packSha256: digest });
      expect(
        change.sourceIds.every((sourceId) =>
          note.references.some((reference) => reference.url === sourceUrls.get(sourceId)),
        ),
      ).toBe(true);
    }
    expect(
      applyLearningReadingCorrections({ ...original, previousEdition: true }, resource(id, digest), editorial).units,
    ).toEqual(original.units);
    expect(applyLearningReadingCorrections(original, resource(id, "different-edition"), editorial)).toBe(original);
    expect(applyLearningReadingCorrections(original, resource(id, digest), null)).toBe(original);
  }
});

it("does not partially modify an edition when any source target has changed", () => {
  const first = changes.changes[0];
  const original = load(first.resourceId, first.packSha256);
  const changed = structuredClone(original);
  const unit = changed.units.find((unit) => unit.id === first.unitId)!;
  unit.nodes = ["unrecognized source text"];
  const result = applyLearningReadingCorrections(changed, resource(first.resourceId, first.packSha256), editorial);
  expect(result).toBe(changed);
});

it("retains complete primary passages across page boundaries, including restored istikhara and qunut clauses", () => {
  const findingIds = ["istikhara-restore-complete-bukhari", "qunut-intact-witr-route"];
  for (const id of findingIds) {
    const edits = changes.changes.filter(
      (change) => change.resourceId === "al-mukhtar" && change.sourceNoteId === id && !change.id.endsWith("/citation"),
    );
    expect(edits).toHaveLength(2);
    const corrected = applyLearningReadingCorrections(
      load(edits[0].resourceId, edits[0].packSha256),
      resource(edits[0].resourceId, edits[0].packSha256),
      editorial,
    );
    const rendered = edits
      .map((edit) => {
        let target: unknown = { children: corrected.units.find((unit) => unit.id === edit.unitId)!.nodes };
        for (const index of edit.nodePath) target = (target as { children: unknown[] }).children[index];
        return typeof target === "string" ? target : (target as { children: string[] }).children.join("");
      })
      .join(" ");
    expect(rendered).toBe(notes.find((note) => note.id === id)!.reading);
  }
  const istikhara = notes.find((note) => note.id === findingIds[0])!.reading!;
  expect(istikhara).toContain("وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ");
  expect(istikhara).toContain("ثُمَّ أَرْضِنِي بِهِ");
});

it("restores Wird prayer conditions and labels the compiler's combined wording without merging routes", () => {
  const first = changes.changes.find((change) => change.id === "wird-night-awakening-complete-bukhari/reading")!;
  const original = load(first.resourceId, first.packSha256);
  const corrected = applyLearningReadingCorrections(original, resource(first.resourceId, first.packSha256), editorial);
  const plain = (value: string) => value.normalize("NFC").replace(/[\u064b-\u065f\u0670ـ]/g, "");
  const page = (number: number) => plain(corrected.units.find((unit) => unit.sourcePage === number)!.text);
  expect(page(50)).toContain("فإن توضأ وصلى قبلت صلاته");
  expect(page(124)).toContain("ثم أرضني به");
  expect(page(124)).toContain("ويسمي حاجته");
  expect(page(83)).toContain("هذه خلاصة المصنف لألفاظ روايات متعددة، وليست نص رواية واحدة");
  expect(page(83)).not.toContain("فحاصل الكلمات المروية في هذا المقام ثمان كلمات");
  const alternatives = page(83);
  for (const source of ["الترمذي ولفظه", "ابن ماجه ولفظه", "أحمد ولفظه", "البزار ولفظه"])
    expect(alternatives).toContain(source);
  expect(page(109)).toContain("ثلاثا، وقل سبع مرات");
  expect(page(129)).toContain("على الإيمان، ومن توفيته منا فتوفه على الإسلام");
  const note = notes.find((note) => note.id === "wird-between-prostrations-route-boundary")!;
  expect(note.explanation.en).toContain("Al-Albani");
  expect(note.explanation.en).toContain("Darussalam");
  expect(note.references.map((reference) => reference.url)).toEqual([
    "https://sunnah.com/abudawud:850",
    "https://sunnah.com/tirmidhi:284",
    "https://sunnah.com/ibnmajah:898",
  ]);
});
