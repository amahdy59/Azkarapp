import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { expect, test } from "vitest";
import { packedMasbahaArtwork, packMasbahaArtworkPlugin } from "./pack-masbaha-artwork.ts";

test("the production pack preserves active artwork and excludes retired decorations", () => {
  const packed = packedMasbahaArtwork();
  const restored = JSON.parse(gunzipSync(Buffer.from(packed, "base64")).toString("utf8"));
  expect(Object.keys(restored).sort()).toEqual([
    "ivory-tasbih-tassel",
    "midnight-layered-hills",
    "midnight-mosque-silhouette",
  ]);
  for (const name of Object.keys(restored)) {
    expect(restored[name]).toBe(readFileSync(`src/assets/masbaha/${name}.svg`, "utf8"));
  }
  expect(restored["midnight-rosette-divider"]).toBeUndefined();
  expect(restored["ivory-bead-inactive"]).toBeUndefined();
  expect(restored["ivory-pointed-arch-top"]).toBeUndefined();
  expect(packed.length).toBeLessThan(JSON.stringify(restored).length);
  const plugin = packMasbahaArtworkPlugin();
  expect(plugin.load("/repo/other.ts")).toBeUndefined();
  const generated = plugin.load("/repo/src/app/components/masbahaArtworkPack.ts").code;
  expect(JSON.parse(generated.replace("export default ", "").replace(/;$/, ""))).toBe(packed);
});
