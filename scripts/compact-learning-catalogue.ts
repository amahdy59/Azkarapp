import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

/** Share the checksum and path stem of immutable book assets in emitted code.
 * Authored metadata remains readable JSON; every runtime asset field is restored. */
export function learningCatalogueCode(value: unknown): string | undefined {
  if (!Array.isArray(value)) return;
  let assets = 0;
  let invalid = false;
  const mimes: Record<string, string> = {
    bin: "application/gzip",
    pdf: "application/pdf",
    png: "image/png",
    webp: "image/webp",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
  };
  const encode = (item: unknown): string => {
    if (Array.isArray(item)) return `[${item.map(encode).join(",")}]`;
    if (item && typeof item === "object") {
      const record = item as Record<string, unknown>;
      if ("sha256" in record || "path" in record) {
        const { path, sha256, bytes, mime } = record;
        if (
          Object.keys(record).sort().join(",") !== "bytes,mime,path,sha256" ||
          typeof sha256 !== "string" ||
          !/^[a-f0-9]{64}$/.test(sha256) ||
          typeof path !== "string" ||
          !path.startsWith(`${sha256}.`) ||
          !/^(bin|pdf|png|webp|jpg|jpeg)$/.test(path.slice(65)) ||
          !Number.isSafeInteger(bytes) ||
          Number(bytes) <= 0 ||
          typeof mime !== "string" ||
          mime !== mimes[path.slice(65)]
        ) {
          invalid = true;
          return "null";
        }
        assets++;
        return `a(${JSON.stringify([sha256, bytes, path.slice(65)])})`;
      }
      return `{${Object.entries(record)
        .map(([key, value]) => `${JSON.stringify(key)}:${encode(value)}`)
        .join(",")}}`;
    }
    return JSON.stringify(item);
  };
  const encoded = encode(value);
  if (invalid || !assets) return;
  return `const m=${JSON.stringify(mimes)};const a=([sha256,bytes,extension])=>({path:sha256+"."+extension,sha256,bytes,mime:m[extension]});export default ${encoded};`;
}

export function compactLearningCatalogue(): Plugin {
  return {
    name: "azkar:compact-learning-catalogue",
    apply: "build",
    enforce: "post",
    transform(code, id) {
      const normalized = id.replaceAll("\\", "/");
      if (!normalized.endsWith("/src/app/learning/catalogue.json") || !code.includes("export default")) return;
      const result = learningCatalogueCode(JSON.parse(readFileSync(id, "utf8")));
      return result ? { code: result, map: null } : undefined;
    },
  };
}
