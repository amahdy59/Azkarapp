import { readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import path from "node:path";
import type { Plugin } from "vite";

/** Exact kit SVGs share one lossless pack instead of repeated escaped literals. */
export function packedMasbahaArtwork(root = process.cwd()): string {
  const directory = path.join(root, "src/assets/masbaha");
  const sources = Object.fromEntries(
    readdirSync(directory)
      .filter((file) =>
        [
          "midnight-rosette-divider.svg",
          "midnight-layered-hills.svg",
          "midnight-mosque-silhouette.svg",
          "ivory-bead-inactive.svg",
          "ivory-tasbih-tassel.svg",
        ].includes(file),
      )
      .sort()
      .map((file) => [file.slice(0, -4), readFileSync(path.join(directory, file), "utf8")]),
  );
  return gzipSync(JSON.stringify(sources), { level: 9 }).toString("base64");
}

export function packMasbahaArtworkPlugin(): Plugin {
  return {
    name: "azkar:pack-masbaha-artwork",
    apply: "build",
    enforce: "pre",
    load(id) {
      if (id.replaceAll("\\", "/").endsWith("/src/app/components/masbahaArtworkPack.ts"))
        return { code: `export default ${JSON.stringify(packedMasbahaArtwork())};`, map: null };
    },
  };
}
