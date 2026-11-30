import type data from "./sourceNotes.json";
import type { LearningEditorialData } from "./editorialData";
import type { LearningResource } from "./types";

export type LearningSourceNote = (typeof data)[number];

/** An annotation only belongs to its exact current Arabic edition and source unit. */
export function learningSourceNotes(
  resource: Pick<LearningResource, "id" | "language" | "pack">,
  unitId: string,
  previousEdition: boolean,
  editorial: LearningEditorialData | null,
): LearningSourceNote[] {
  if (resource.language !== "ar" || previousEdition || !editorial) return [];
  return editorial.notes.filter((note) =>
    note.bindings.some(
      (binding) =>
        binding.resourceId === resource.id && binding.unitId === unitId && binding.packSha256 === resource.pack.sha256,
    ),
  );
}
