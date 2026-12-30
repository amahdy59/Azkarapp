import { readFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { Buffer } from "node:buffer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { packReleaseHistory } from "./release-history-format.mjs";

describe("lossless offline release archive", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("retains every source stamp and bilingual note exactly", () => {
    const history = JSON.parse(readFileSync("src/app/releaseHistory.data.json", "utf8"));
    const bytes = readFileSync("src/app/release-history.bin");
    expect(JSON.parse(gunzipSync(bytes).toString("utf8"))).toEqual(packReleaseHistory(history));
    const original = JSON.stringify(history);
    expect(bytes.length).toBeLessThan(Buffer.byteLength(original) / 2);
    expect(bytes.length).toBeLessThan(gzipSync(original, { level: 9, memLevel: 9 }).length);
  });
  it("decodes the complete history offline and caches a single decode", async () => {
    vi.resetModules();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new globalThis.Response(readFileSync("src/app/release-history.bin"))),
    );
    const { loadReleaseHistory } = await import("../src/app/releaseHistory.ts");
    const first = loadReleaseHistory();
    expect(loadReleaseHistory()).toBe(first);
    expect(await first).toEqual(JSON.parse(readFileSync("src/app/releaseHistory.data.json", "utf8")));
  });
  it("still opens the previous archive format", async () => {
    vi.resetModules();
    const history = JSON.parse(readFileSync("src/app/releaseHistory.data.json", "utf8")).slice(0, 2);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new globalThis.Response(gzipSync(JSON.stringify(history)))),
    );
    const { loadReleaseHistory } = await import("../src/app/releaseHistory.ts");
    expect(await loadReleaseHistory()).toEqual(history);
  });
  it("uses the bundled summary when the two languages do not align", async () => {
    vi.resetModules();
    const packed = { releases: ["example"], ar: [["ملخص"]], en: [] };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new globalThis.Response(gzipSync(JSON.stringify(packed)))),
    );
    const { loadReleaseHistory, latestBundledRelease } = await import("../src/app/releaseHistory.ts");
    expect(await loadReleaseHistory()).toEqual([latestBundledRelease]);
  });
  it("keeps the latest notes readable if archive decoding is unavailable", async () => {
    vi.resetModules();
    vi.stubGlobal("DecompressionStream", undefined);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new globalThis.Response(readFileSync("src/app/release-history.bin"))),
    );
    const { loadReleaseHistory, latestBundledRelease } = await import("../src/app/releaseHistory.ts");
    expect(await loadReleaseHistory()).toEqual([latestBundledRelease]);
  });
});
