import { readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import path from "node:path";
import type { Plugin } from "vite";

const reserved = new Set(["crescent-star", "ornamental-content-frame", "ornamental-divider", "botanical-sprig"]);

/** Build-owned, exact SVG bytes. Authored sources and design geometry stay untouched. */
export function shareArtworkSourceData(root = process.cwd()) {
  return Object.fromEntries(
    ["ivory", "emerald", "midnight"].map((theme) => {
      const directory = path.join(root, "src/assets/share-card", theme, "svg");
      return [
        theme,
        Object.fromEntries(
          readdirSync(directory)
            .filter((file) => file.endsWith(".svg") && !reserved.has(file.slice(0, -4)))
            .sort()
            .map((file) => [
              file.slice(0, -4).replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase()),
              readFileSync(path.join(directory, file), "utf8"),
            ]),
        ),
      ];
    }),
  );
}

export function packedShareArtwork(root = process.cwd()): string {
  return gzipSync(JSON.stringify(shareArtworkSourceData(root)), { level: 9 }).toString("base64");
}

export function packShareArtworkPlugin(): Plugin {
  return {
    name: "azkar:pack-share-artwork",
    apply: "build",
    enforce: "pre",
    load(id) {
      if (id.replaceAll("\\", "/").endsWith("/src/app/share/shareArtworkPack.ts"))
        return { code: `export default ${JSON.stringify(packedShareArtwork())};`, map: null };
    },
  };
}
