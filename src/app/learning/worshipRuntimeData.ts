import curriculumData from "./worshipCurriculum.runtime.json";
import contentData from "./worshipContent.json";
import presentationData from "./worshipPresentation.json";
import { decodeWorshipRuntimeData, type WorshipRuntimeBundle } from "./worshipCodec";

export type { WorshipRuntimeBundle };

let resolved: WorshipRuntimeBundle | undefined = {
  curriculum: curriculumData,
  content: contentData,
  presentation: presentationData,
};
let pending: Promise<WorshipRuntimeBundle> | undefined;

/** Load from a precached binary URL in production builds; synchronous in development and unit tests. */
export function loadWorshipRuntimeFromUrl(url: string): Promise<WorshipRuntimeBundle> {
  if (resolved) return Promise.resolve(resolved);
  pending ??= (async () => {
    const response = await fetch(url);
    if (!response.ok || !response.body) throw new Error("Worship guide data unavailable");
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    const bundle = decodeWorshipRuntimeData(new Uint8Array(await new Response(stream).arrayBuffer()));
    resolved = bundle;
    return bundle;
  })().catch((error: unknown) => {
    pending = undefined;
    throw error;
  });
  return pending;
}

export function resetWorshipRuntimeForTests(initial?: WorshipRuntimeBundle): void {
  resolved = initial;
  pending = undefined;
}

export function loadWorshipRuntimeData(): Promise<WorshipRuntimeBundle> {
  return resolved ? Promise.resolve(resolved) : Promise.reject(new Error("Worship guide data unavailable"));
}

export function getWorshipRuntimeData(): WorshipRuntimeBundle {
  if (!resolved) throw new Error("Worship guide data accessed before loading");
  return resolved;
}
