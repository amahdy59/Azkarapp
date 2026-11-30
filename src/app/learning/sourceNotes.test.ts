import { expect, it } from "vitest";
import data from "./sourceNotes.json";
import { learningSourceNotes } from "./sourceNotes";
import type { LearningResource } from "./types";

it("keeps notes on their exact edition/unit and out of English or older offline editions", () => {
  const note = data.find((entry) => entry.id === "wird-distress-greatness")!;
  const binding = note.bindings[0];
  const resource = {
    id: "al-wird-an-nabawi",
    language: "ar",
    pack: { sha256: binding.packSha256 },
  } as LearningResource;
  const editorial = { notes: data, corrections: { resources: [] } };
  expect(learningSourceNotes(resource, "p-114", false, editorial).map((entry) => entry.id)).toContain(note.id);
  expect(learningSourceNotes(resource, "p-113", false, editorial).map((entry) => entry.id)).toContain(note.id);
  expect(learningSourceNotes(resource, "p-112", false, editorial)).toEqual([]);
  expect(learningSourceNotes(resource, "p-114", true, editorial)).toEqual([]);
  expect(learningSourceNotes(resource, "p-114", false, null)).toEqual([]);
  expect(learningSourceNotes({ ...resource, language: "en" }, "p-114", false, editorial)).toEqual([]);
  expect(
    learningSourceNotes({ ...resource, pack: { ...resource.pack, sha256: "old-edition" } }, "p-114", false, editorial),
  ).toEqual([]);
});
