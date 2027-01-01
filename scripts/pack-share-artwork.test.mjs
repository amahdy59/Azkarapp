/* global Blob, DecompressionStream, Response */
import { Buffer } from "node:buffer";
import { gunzipSync } from "node:zlib";
import { expect, test } from "vitest";
import { packedShareArtwork, shareArtworkSourceData, packShareArtworkPlugin } from "./pack-share-artwork.ts";

test("production artwork restores renderer SVGs byte for byte and excludes unused authoring assets", async () => {
  const original = shareArtworkSourceData();
  const packed = packedShareArtwork();
  expect(JSON.parse(gunzipSync(Buffer.from(packed, "base64")).toString("utf8"))).toEqual(original);
  const stream = new Blob([Uint8Array.from(Buffer.from(packed, "base64"))])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  expect(await new Response(stream).json()).toEqual(original);
  for (const sources of Object.values(original)) {
    expect(sources.layeredHills).toContain("<svg");
    expect(sources.minimalDivider).toContain("<svg");
    expect(sources.mosqueSilhouette).toContain("<svg");
    expect(sources.pointedArchFrame).toBeUndefined();
    expect(sources.geometricCorner).toBeUndefined();
    expect(sources.crescentStar).toBeUndefined();
    expect(sources.ornamentalDivider).toBeUndefined();
    expect(sources.botanicalSprig).toBeUndefined();
  }
  expect(Buffer.byteLength(packed)).toBeLessThan(Buffer.byteLength(JSON.stringify(original)));
  const plugin = packShareArtworkPlugin();
  expect(plugin.load("/repo/other.ts")).toBeUndefined();
  const generated = plugin.load("/repo/src/app/share/shareArtworkPack.ts").code;
  expect(JSON.parse(generated.replace("export default ", "").replace(/;$/, ""))).toBe(packed);
});
