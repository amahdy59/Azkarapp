import { gzipSync } from "node:zlib";
import { Buffer } from "node:buffer";

/** Lossless build-only packing; authoring JSON and archived evidence remain readable. */
export function packLearningEditorialData(data) {
  const resources = data.corrections.resources.map(([id, digest]) => [id, digest]);
  const records = data.notes.map((n) => [
    [
      n.id,
      n.title.ar,
      n.title.en,
      n.explanation.ar,
      n.explanation.en,
      n.reading,
      n.references.map((r) => [r.collection.ar, r.collection.en, r.number, r.url]),
      n.bindings.map((b) => {
        const index = resources.findIndex(([id, digest]) => id === b.resourceId && digest === b.packSha256);
        if (index < 0) throw new Error("Unbound editorial resource");
        return [index, b.unitId];
      }),
    ],
    [],
  ]);
  data.corrections.resources.forEach(([, , edits], resource) =>
    edits.forEach((edit, index) => {
      const [unit, path, before, after, note] = edit;
      if (!records[note]) throw new Error("Unbound editorial note");
      records[note][1].push([resource, index, unit, path, before, after]);
    }),
  );
  const json = JSON.stringify([resources, records]);
  const alphabet = [...new Set([...json])];
  if (alphabet.length > 256) throw new Error("Editorial alphabet exceeds one-byte packing");
  const indices = new Map(alphabet.map((character, index) => [character, index]));
  const header = Buffer.from(alphabet.join(""));
  if (header.length > 65535) throw new Error("Editorial alphabet header too large");
  return gzipSync(
    Buffer.concat([
      Buffer.from([65, 90, 69, 1, header.length >> 8, header.length & 255]),
      header,
      Buffer.from([...json].map((character) => indices.get(character))),
    ]),
    { level: 9 },
  );
}
