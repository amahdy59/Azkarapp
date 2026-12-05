import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { expect, test } from "vitest";
import { packedMasbahaArtwork, packMasbahaArtworkPlugin } from "./pack-masbaha-artwork.ts";

test("the production pack preserves every kit graphic and the corrected divider paint coordinates", () => {
  const packed = packedMasbahaArtwork();
  const restored = JSON.parse(gunzipSync(Buffer.from(packed, "base64")).toString("utf8"));
  expect(Object.keys(restored)).toHaveLength(5);
  for (const name of Object.keys(restored)) {
    expect(restored[name]).toBe(readFileSync(`src/assets/masbaha/${name}.svg`, "utf8"));
  }
  expect(restored["midnight-rosette-divider"]).toContain('gradientUnits="userSpaceOnUse"');
  expect(restored["midnight-rosette-divider"]).toContain('x1="14" y1="36" x2="281" y2="36"');
  expect(restored["ivory-pointed-arch-top"]).toBeUndefined();
  expect(packed.length).toBeLessThan(JSON.stringify(restored).length);
  const plugin = packMasbahaArtworkPlugin();
  expect(plugin.load("/repo/other.ts")).toBeUndefined();
  const generated = plugin.load("/repo/src/app/components/masbahaArtworkPack.ts").code;
  expect(JSON.parse(generated.replace("export default ", "").replace(/;$/, ""))).toBe(packed);
});
