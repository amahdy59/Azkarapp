import type { LearningEditorialData } from "./editorialData";

type PackedNote = [
  string,
  string,
  string,
  string,
  string,
  string | null,
  [string, string, string, string][],
  [number, string][],
];
type Edit = [string, number[], string, string | [number, number, string] | null, number];
type Record = [PackedNote, [number, number, string, number[], string, Edit[3]][]];

/** Decode only the bundled format; exact text and correction ordering are preserved. */
export function decodeLearningEditorialData(bytes: Uint8Array): LearningEditorialData {
  if (bytes[0] !== 65 || bytes[1] !== 90 || bytes[2] !== 69 || bytes[3] !== 1 || bytes.length < 6)
    throw new Error("Invalid editorial asset");
  const end = 6 + new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint16(4);
  if (end >= bytes.length) throw new Error("Invalid editorial alphabet");
  const alphabet = [...new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(6, end))];
  if (!alphabet.length || alphabet.length > 256 || new Set(alphabet).size !== alphabet.length)
    throw new Error("Invalid editorial alphabet");
  const json = Array.from(bytes.subarray(end), (index) => {
    if (index >= alphabet.length) throw new Error("Invalid editorial character");
    return alphabet[index];
  }).join("");
  const [resources, records] = JSON.parse(json) as [[string, string][], Record[]];
  const corrections: [string, string, Edit[]][] = resources.map(([id, digest]) => [id, digest, []]);
  const notes = records.map(([n, edits], note) => {
    edits.forEach(([resource, index, unit, path, before, after]) => {
      const target = corrections[resource];
      if (!target) throw new Error("Invalid editorial resource");
      target[2][index] = [unit, path, before, after, note];
    });
    return {
      id: n[0],
      title: { ar: n[1], en: n[2] },
      explanation: { ar: n[3], en: n[4] },
      reading: n[5],
      references: n[6].map(([ar, en, number, url]) => ({ collection: { ar, en }, number, url })),
      bindings: n[7].map(([resource, unitId]) => {
        const target = resources[resource];
        if (!target) throw new Error("Invalid editorial resource");
        return { resourceId: target[0], packSha256: target[1], unitId };
      }),
    };
  });
  return { notes, corrections: { resources: corrections } };
}
