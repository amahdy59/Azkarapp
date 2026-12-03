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
type Columns = [string[], string[], string[], string[], string[], PackedNote[6][], PackedNote[7][]];
type Record = [string | null, [number, number, string, number[], string, Edit[3]][]];

function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error("Invalid editorial asset");
  return value;
}

/** Decode only the bundled format; exact text and correction ordering are preserved. */
export function decodeLearningEditorialData(bytes: Uint8Array): LearningEditorialData {
  if (bytes[0] !== 65 || bytes[1] !== 90 || bytes[2] !== 69 || bytes[3] !== 2 || bytes.length < 6)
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
  const [resources, columns, records] = JSON.parse(json) as [[string, string][], Columns, Record[]];
  const corrections: [string, string, Edit[]][] = resources.map(([id, digest]) => [id, digest, []]);
  const notes = records.map(([reading, edits], note) => {
    edits.forEach(([resource, index, unit, path, before, after]) => {
      const target = corrections[resource];
      if (!target) throw new Error("Invalid editorial resource");
      target[2][index] = [unit, path, before, after, note];
    });
    return {
      id: required(columns[0][note]),
      title: { ar: required(columns[1][note]), en: required(columns[2][note]) },
      explanation: { ar: required(columns[3][note]), en: required(columns[4][note]) },
      reading,
      references: required(columns[5][note]).map(([ar, en, number, url]) => ({ collection: { ar, en }, number, url })),
      bindings: required(columns[6][note]).map(([resource, unitId]) => {
        const target = resources[resource];
        if (!target) throw new Error("Invalid editorial resource");
        return { resourceId: target[0], packSha256: target[1], unitId };
      }),
    };
  });
  return { notes, corrections: { resources: corrections } };
}
