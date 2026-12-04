import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

/** Repeated JSON keys are shared at build time; every authored value is restored. */
export function recordingMetadataCode(value: unknown): string {
  const shapes: string[][] = [];
  const indices = new Map<string, number>();
  const encode = (item: unknown): unknown => {
    if (Array.isArray(item)) return [-1, ...item.map(encode)];
    if (item && typeof item === "object") {
      const record = item as Record<string, unknown>,
        keys = Object.keys(record),
        signature = JSON.stringify(keys);
      let index = indices.get(signature);
      if (index === undefined) {
        index = shapes.push(keys) - 1;
        indices.set(signature, index);
      }
      return [index, ...keys.map((key) => encode(record[key]))];
    }
    return item;
  };
  const encoded = encode(value);
  return `const keys=${JSON.stringify(shapes)};function decode(v){return Array.isArray(v)?v[0]===-1?v.slice(1).map(decode):Object.fromEntries(keys[v[0]].map((key,i)=>[key,decode(v[i+1])])):v}export default decode(${JSON.stringify(encoded)});`;
}

export function compactRecordingMetadata(): Plugin {
  return {
    name: "azkar:compact-recording-metadata",
    apply: "build",
    enforce: "post",
    transform(code, id) {
      const files = [
        "/src/app/audio/additionalAudio.data.json",
        "/src/app/learning/worshipCurriculum.runtime.json",
        "/src/app/learning/worshipContent.json",
        "/src/app/learning/readerArtwork.json",
        "/src/app/content/reviewedCollectionCitations.json",
        "/src/app/content/homeReminderFallbacks.json",
      ];
      if (!files.some((file) => id.replaceAll("\\", "/").endsWith(file)) || !code.includes("export default")) return;
      return { code: recordingMetadataCode(JSON.parse(readFileSync(id, "utf8"))), map: null };
    },
  };
}
