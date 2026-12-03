import fs from "node:fs";
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { buildLearningSourceNotes } from "./prepare-learning-source-notes.mjs";
import { correctedEnglishDraft } from "./source-english-editions.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const authored = () =>
  read("src/app/learning/readingCorrections.json").changes.filter((c) => c.resourceId === "dalil-al-mutamir-full");
const english = () => correctedEnglishDraft(read("docs/learning/source-editions/umrah-full-english-draft.json"));

it("binds the restored second laka in Sayyid al-istighfar to Bukhari 6306", () => {
  const edit = authored().find((c) => c.id === "umrah-sayyid-istighfar-restore-laka/reading");
  expect(edit.before).toContain("وأبوء بذنبي");
  expect(edit.after).toContain("وَأَبُوءُ لَكَ بِذَنْبِي");
  expect(edit.sourceIds).toEqual(["bukhari:6306"]);
  expect(createHash("sha256").update(edit.before).digest("hex")).toBe(edit.beforeSha256);
  const notes = buildLearningSourceNotes().notes;
  expect(notes.find((n) => n.id === edit.sourceNoteId).reading).toBe(edit.sourceSpan.replacement);
  expect(english().pages.find((p) => p.sourcePage === 117).blocks[0].text).toContain("acknowledge to You my sin");
});

it("corrects the pardon prayer reference without changing its Arabic wording or adding Karim", () => {
  const edit = authored().find((c) => c.id === "umrah-pardon-ibnmajah-reference/citation");
  expect(edit.nodePath).toEqual([2, 2, 0]);
  expect(edit.before).toContain("أبو داود");
  expect(edit.after).toContain("ابن ماجه ٣٨٥٠");
  expect(edit.sourceIds).toEqual(["ibnmajah:3850"]);
  expect(authored().some((c) => c.unitId === "p-116" && JSON.stringify(c.nodePath) === "[2,1,0]")).toBe(false);
  const body = english().pages.find((p) => p.sourcePage === 116).blocks[1].text;
  expect(body).toContain("Ibn Majah 3850");
  expect(body).not.toContain("Abu Dawud");
});

it("preserves the intact Bukhari trials prayer rather than importing Muslim's different order", () => {
  const edit = authored().find((c) => c.id === "umrah-trials-preserve-bukhari-6368/citation");
  expect(edit.nodePath).toEqual([6, 2, 0]);
  expect(edit.sourceIds).toEqual(["bukhari:6368"]);
  expect(edit.after).toContain("بترتيب مستقل");
  expect(authored().some((c) => c.unitId === "p-108" && JSON.stringify(c.nodePath) === "[6,1,0]")).toBe(false);
  const body = english().pages.find((p) => p.sourcePage === 108).blocks[5].text;
  expect(body).toContain("laziness, decrepit old age, sin and debt");
  expect(body).toContain("Wording: Bukhari 6368");
});
