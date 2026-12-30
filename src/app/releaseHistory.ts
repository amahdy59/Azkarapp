import latest from "../../public/release-notes.json";
import type { ReleaseNotes } from "./releaseNotes";
import archiveUrl from "./release-history.bin?url";

interface PackedReleaseHistory {
  releases: string[];
  ar: string[][];
  en: string[][];
}

export const latestBundledRelease: ReleaseNotes = latest;
let cached: Promise<ReleaseNotes[]> | undefined;
/** The lossless archive is precached with the app and decoded locally. */
export function loadReleaseHistory(): Promise<ReleaseNotes[]> {
  return (cached ??= (async () => {
    try {
      const response = await fetch(archiveUrl);
      if (!response.ok) return [latestBundledRelease];
      const bytes = await response.arrayBuffer();
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      const packed = JSON.parse(await new Response(stream).text()) as PackedReleaseHistory | ReleaseNotes[];
      if (Array.isArray(packed)) return packed;
      const { releases, ar, en } = packed;
      if (releases.length !== ar.length || releases.length !== en.length) return [latestBundledRelease];
      return releases.map((release, index) => ({ release, ar: ar[index]!, en: en[index]! }));
    } catch {
      return [latestBundledRelease];
    }
  })());
}
