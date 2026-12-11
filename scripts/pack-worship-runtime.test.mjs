import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { packWorshipRuntimeData, readAndPackWorshipRuntime } from "./pack-worship-runtime.ts";
import { decodeWorshipRuntimeData } from "../src/app/learning/worshipCodec.ts";

describe("worship runtime binary packing", () => {
  it("round-trips the complete authored worship curriculum, basic stages and presentation edits", () => {
    const curriculum = JSON.parse(fs.readFileSync("src/app/learning/worshipCurriculum.runtime.json", "utf8"));
    const content = JSON.parse(fs.readFileSync("src/app/learning/worshipContent.json", "utf8"));
    const presentation = JSON.parse(fs.readFileSync("src/app/learning/worshipPresentation.json", "utf8"));
    const packed = readAndPackWorshipRuntime();
    expect(packed.byteLength).toBeLessThan(65_000);
    const decoded = decodeWorshipRuntimeData(new Uint8Array(gunzipSync(packed)));
    expect(decoded).toEqual({ curriculum, content, presentation });
    expect(JSON.stringify(decoded)).toBe(JSON.stringify({ curriculum, content, presentation }));
  });

  it("rejects malformed inputs, truncated headers, duplicate alphabets and out-of-range characters", () => {
    expect(() => packWorshipRuntimeData([])).toThrow("Invalid worship runtime input");
    const overflow = [
      { text: Array.from({ length: 257 }, (_, index) => String.fromCodePoint(0x400 + index)).join("") },
      {},
      {},
    ];
    expect(() => packWorshipRuntimeData(overflow)).toThrow("one-byte packing");

    const valid = new Uint8Array(gunzipSync(packWorshipRuntimeData([{ a: "بِسْمِ ٱللَّهِ" }, { b: 1 }, { c: [] }])));
    const badVersion = valid.slice();
    badVersion[3] = 9;
    expect(() => decodeWorshipRuntimeData(badVersion)).toThrow("Invalid worship asset");
    expect(() => decodeWorshipRuntimeData(valid.subarray(0, 5))).toThrow("Invalid worship asset");

    const badLength = valid.slice();
    badLength[4] = 255;
    badLength[5] = 255;
    expect(() => decodeWorshipRuntimeData(badLength)).toThrow("Invalid worship alphabet");

    const badChar = valid.slice();
    badChar[badChar.length - 1] = 255;
    expect(() => decodeWorshipRuntimeData(badChar)).toThrow("Invalid worship character");

    expect(() => decodeWorshipRuntimeData(new Uint8Array([65, 90, 87, 1, 0, 2, 97, 97, 0]))).toThrow(
      "Invalid worship alphabet",
    );
  });
});
