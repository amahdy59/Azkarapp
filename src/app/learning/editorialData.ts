import editorialUrl from "./editorialData.runtime.bin?url";
import type notes from "./sourceNotes.json";
import type corrections from "./readingCorrections.runtime.json";

export interface LearningEditorialData {
  notes: typeof notes;
  corrections: Omit<typeof corrections, "words">;
}

let pending: Promise<LearningEditorialData> | undefined;

/** The build precaches this bundled asset alongside the reader for offline use. */
export function loadLearningEditorialData(): Promise<LearningEditorialData> {
  pending ??= (async () => {
    const response = await fetch(editorialUrl);
    if (!response.ok || !response.body) throw new Error("Source notes unavailable");
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    return (await new Response(stream).json()) as LearningEditorialData;
  })().catch((error: unknown) => {
    pending = undefined;
    throw error;
  });
  return pending;
}
