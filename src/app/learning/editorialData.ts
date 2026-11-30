import editorialUrl from "./editorialData.runtime.bin?url";
import type notes from "./sourceNotes.json";
import { decodeLearningEditorialData } from "./editorialCodec";

export interface LearningEditorialData {
  notes: typeof notes;
  corrections: { resources: [string, string, LearningRuntimeCorrection[]][] };
}

export type LearningRuntimeCorrection = [
  unitId: string,
  nodePath: number[],
  before: string,
  after: string | [prefix: number, suffix: number, insertion: string] | null,
  sourceNoteIndex: number,
];

let pending: Promise<LearningEditorialData> | undefined;

/** The build precaches this bundled asset alongside the reader for offline use. */
export function loadLearningEditorialData(): Promise<LearningEditorialData> {
  pending ??= (async () => {
    const response = await fetch(editorialUrl);
    if (!response.ok || !response.body) throw new Error("Source notes unavailable");
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    return decodeLearningEditorialData(new Uint8Array(await new Response(stream).arrayBuffer()));
  })().catch((error: unknown) => {
    pending = undefined;
    throw error;
  });
  return pending;
}
