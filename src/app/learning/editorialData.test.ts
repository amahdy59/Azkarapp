import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { DecompressionStream } from "node:stream/web";
import { expect, it, vi } from "vitest";
import { loadLearningEditorialData } from "./editorialData";
import { decodeLearningEditorialData } from "./editorialCodec";

const bytes = fs.readFileSync("src/app/learning/editorialData.runtime.bin");
const expected = decodeLearningEditorialData(gunzipSync(bytes));

it("decodes every precached source note and exact correction and shares concurrent work", async () => {
  vi.stubGlobal("DecompressionStream", DecompressionStream);
  const fetchAsset = vi.fn(async () => new Response(bytes));
  vi.stubGlobal("fetch", fetchAsset);
  try {
    const first = loadLearningEditorialData();
    expect(loadLearningEditorialData()).toBe(first);
    expect(await first).toEqual(expected);
    expect(fetchAsset).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("allows a fresh attempt after the bundled asset fails to load", async () => {
  vi.resetModules();
  const { loadLearningEditorialData: load } = await import("./editorialData");
  vi.stubGlobal("DecompressionStream", DecompressionStream);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(null, { status: 503 })),
  );
  try {
    await expect(load()).rejects.toThrow("Source notes unavailable");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(bytes)),
    );
    expect(await load()).toEqual(expected);
  } finally {
    vi.unstubAllGlobals();
  }
});
