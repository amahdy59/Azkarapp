import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { Buffer } from "node:buffer";
import path from "node:path";
import type { Plugin } from "vite";

/** Lossless build-only packing of reviewed worship lessons, stages and presentation metadata. */
export function packWorshipRuntimeData(data: readonly [unknown, unknown, unknown]): Buffer {
  if (!Array.isArray(data) || data.length !== 3 || data.some((item) => !item || typeof item !== "object")) {
    throw new Error("Invalid worship runtime input");
  }
  const json = JSON.stringify(data);
  const alphabet = [...new Set([...json])];
  if (alphabet.length > 256) throw new Error("Worship alphabet exceeds one-byte packing");
  const indices = new Map(alphabet.map((character, index) => [character, index]));
  const header = Buffer.from(alphabet.join(""));
  if (header.length > 65535) throw new Error("Worship alphabet header too large");
  return gzipSync(
    Buffer.concat([
      Buffer.from([65, 90, 87, 1, header.length >> 8, header.length & 255]),
      header,
      Buffer.from([...json].map((character) => indices.get(character)!)),
    ]),
    { level: 9, memLevel: 5 },
  );
}

export function readAndPackWorshipRuntime(root = process.cwd()): Buffer {
  const read = (relativePath: string): unknown => JSON.parse(readFileSync(path.join(root, relativePath), "utf8"));
  return packWorshipRuntimeData([
    read("src/app/learning/worshipCurriculum.runtime.json"),
    read("src/app/learning/worshipContent.json"),
    read("src/app/learning/worshipPresentation.json"),
  ]);
}

export function packWorshipRuntimePlugin(): Plugin {
  return {
    name: "azkar:pack-worship-runtime",
    apply: "build",
    enforce: "pre",
    load(id) {
      if (!id.replaceAll("\\", "/").endsWith("/src/app/learning/worshipRuntimeData.ts")) return;
      const referenceId = this.emitFile({
        type: "asset",
        name: "worshipData.runtime.bin",
        source: readAndPackWorshipRuntime(),
      });
      return {
        code: [
          'import { decodeWorshipRuntimeData } from "./worshipCodec";',
          `const assetUrl = import.meta.ROLLUP_FILE_URL_${referenceId};`,
          "let resolved;",
          "let pending;",
          "export function loadWorshipRuntimeData() {",
          "  if (resolved) return Promise.resolve(resolved);",
          "  pending ??= (async () => {",
          "    const response = await fetch(assetUrl);",
          '    if (!response.ok || !response.body) throw new Error("Worship guide data unavailable");',
          '    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));',
          "    resolved = decodeWorshipRuntimeData(new Uint8Array(await new Response(stream).arrayBuffer()));",
          "    return resolved;",
          "  })().catch((error) => {",
          "    pending = undefined;",
          "    throw error;",
          "  });",
          "  return pending;",
          "}",
          "export function getWorshipRuntimeData() {",
          '  if (!resolved) throw new Error("Worship guide data accessed before loading");',
          "  return resolved;",
          "}",
        ].join("\n"),
        map: null,
      };
    },
  };
}
