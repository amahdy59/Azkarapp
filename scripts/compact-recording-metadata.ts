import { readFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import type { Plugin } from "vite";

/** Repeated JSON keys are shared at build time; every authored value is restored. */
export function recordingMetadataCode(value: unknown, shareStrings = false): string {
  const shapes: string[][] = [];
  const indices = new Map<string, number>();
  const strings: string[] = [];
  const stringIndices = new Map<string, number>();
  if (shareStrings) {
    const counts = new Map<string, number>();
    const count = (item: unknown) => {
      if (typeof item === "string") counts.set(item, (counts.get(item) ?? 0) + 1);
      else if (Array.isArray(item)) item.forEach(count);
      else if (item && typeof item === "object") Object.values(item).forEach(count);
    };
    count(value);
    for (const [text, occurrences] of counts) {
      // Include the pool item and each tagged reference in the byte estimate.
      if (occurrences > 1 && (occurrences - 1) * Buffer.byteLength(JSON.stringify(text)) > occurrences * 16 + 64) {
        stringIndices.set(text, strings.length);
        strings.push(text);
      }
    }
  }
  const encode = (item: unknown): unknown => {
    if (typeof item === "string" && stringIndices.has(item)) return [-2, stringIndices.get(item)];
    if (Array.isArray(item)) return [-1, ...item.map(encode)];
    if (item && typeof item === "object") {
      const record = item as Record<string, unknown>,
        keys = Object.keys(record),
        signature = JSON.stringify(keys);
      // Asset dictionaries already carry each exact key in the value's id.
      // Tag the dictionary instead of shipping that identity twice.
      if (
        shareStrings &&
        keys.length > 1 &&
        keys.every((key) => {
          const entry = record[key];
          return entry && typeof entry === "object" && !Array.isArray(entry) && (entry as { id?: unknown }).id === key;
        })
      )
        return [-3, ...keys.map((key) => encode(record[key]))];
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
  return `const keys=${JSON.stringify(shapes)};${strings.length ? `const strings=${JSON.stringify(strings)};` : ""}function decode(v){return Array.isArray(v)?${strings.length ? "v[0]===-2?strings[v[1]]:" : ""}${shareStrings ? "v[0]===-3?Object.fromEntries(v.slice(1).map(decode).map(x=>[x.id,x])):" : ""}v[0]===-1?v.slice(1).map(decode):Object.fromEntries(keys[v[0]].map((key,i)=>[key,decode(v[i+1])])):v}export default decode(${JSON.stringify(encoded)});`;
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
        "/src/app/learning/readerArtworkPart2.json",
        "/src/app/learning/readerArtworkAdditions.json",
        "/src/app/content/quranWordMeanings.data.json",
        "/src/app/content/reviewedCollectionCitations.json",
        "/src/app/content/homeReminderFallbacks.json",
        "/src/app/content/readerWordDefinitions.en.json",
        "/src/app/content/quranWordQuiz.data.json",
        "/src/app/learning/weeklyStories.review.json",
        "/src/app/learning/nawawi.review.json",
        "/src/app/learning/nawawi-benefits.review.json",
        "/src/app/learning/nawawi-commentary.review.json",
        "/src/app/learning/nawawi-glossary.review.json",
        "/src/app/learning/nawawi-vocabulary.review.json",
      ];
      if (!files.some((file) => id.replaceAll("\\", "/").endsWith(file)) || !code.includes("export default")) return;
      const data = JSON.parse(readFileSync(id, "utf8"));
      const shaped = recordingMetadataCode(data);
      const shared = recordingMetadataCode(data, true);
      return {
        // Every value remains exact; only accept the shared representation
        // when it is smaller for this particular authored resource.
        code: Buffer.byteLength(shared) < Buffer.byteLength(shaped) ? shared : shaped,
        map: null,
      };
    },
  };
}
