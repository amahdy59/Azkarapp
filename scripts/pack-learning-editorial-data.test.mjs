import { gunzipSync } from "node:zlib";
import { expect, it } from "vitest";
import { packLearningEditorialData } from "./pack-learning-editorial-data.mjs";
import { decodeLearningEditorialData } from "../src/app/learning/editorialCodec.ts";

const fixture = () => ({
  notes: [
    {
      id: "source",
      title: { ar: "عَرَبِيّ", en: "Unicode 🌙" },
      explanation: { ar: "دليل", en: "Exact punctuation: «quote»." },
      reading: "دعاءٌ كامل",
      references: [{ collection: { ar: "مصدر", en: "Source" }, number: "1a", url: "https://example.org/1a" }],
      bindings: [{ resourceId: "book", unitId: "p-1", packSha256: "digest" }],
    },
  ],
  corrections: {
    resources: [
      [
        "book",
        "digest",
        [
          ["p-2", [1, 0], "original second", [2, 1, "replacement"], 0],
          ["p-1", [0], "original first", null, 0],
        ],
      ],
    ],
  },
});

it("round-trips exact Unicode, bindings, delta edits and original edit ordering", () => {
  const data = fixture();
  const snapshot = JSON.parse(JSON.stringify(data));
  const packed = packLearningEditorialData(data);
  expect(decodeLearningEditorialData(gunzipSync(packed))).toEqual(data);
  expect(data).toEqual(snapshot);
  expect(packLearningEditorialData(data)).toEqual(packed);
});

it("rejects missing resource/note bindings instead of silently dropping evidence", () => {
  const resource = fixture();
  resource.notes[0].bindings[0].packSha256 = "stale";
  expect(() => packLearningEditorialData(resource)).toThrow("Unbound editorial resource");
  const note = fixture();
  note.corrections.resources[0][2][0][4] = 9;
  expect(() => packLearningEditorialData(note)).toThrow("Unbound editorial note");
  const alphabet = fixture();
  alphabet.notes[0].reading = Array.from({ length: 257 }, (_, i) => String.fromCodePoint(0x400 + i)).join("");
  expect(() => packLearningEditorialData(alphabet)).toThrow("one-byte packing");
});

it("rejects truncated, invalid or unknown binary alphabets before parsing corrections", () => {
  const bytes = new Uint8Array(gunzipSync(packLearningEditorialData(fixture())));
  const invalidHeader = bytes.slice();
  invalidHeader[3] = 2;
  expect(() => decodeLearningEditorialData(invalidHeader)).toThrow("Invalid editorial asset");
  expect(() => decodeLearningEditorialData(bytes.subarray(0, 5))).toThrow("Invalid editorial asset");
  const truncated = bytes.slice();
  truncated[4] = 255;
  truncated[5] = 255;
  expect(() => decodeLearningEditorialData(truncated)).toThrow("Invalid editorial alphabet");
  const invalidCharacter = bytes.slice();
  invalidCharacter[invalidCharacter.length - 1] = 255;
  expect(() => decodeLearningEditorialData(invalidCharacter)).toThrow("Invalid editorial character");
  expect(() => decodeLearningEditorialData(new Uint8Array([65, 90, 69, 1, 0, 2, 97, 97, 0]))).toThrow(
    "Invalid editorial alphabet",
  );
});
