import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import type { Plugin } from "vite";

/** Same deferred JavaScript resource, lossless bytes, no provider/asset fetch. */
export function dailyHadithModuleCode(value: unknown): string {
  const packed = gzipSync(JSON.stringify(value), { level: 9 }).toString("base64");
  return `const bytes=Uint8Array.from(atob(${JSON.stringify(packed)}),c=>c.charCodeAt(0));export default new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).json();`;
}

export function compactDailyHadith(): Plugin {
  return {
    name: "azkar:compact-daily-hadith",
    apply: "build",
    enforce: "post",
    transform(code, id) {
      if (
        !id.replaceAll("\\", "/").endsWith("/src/app/content/dailyLearning/hadithC.data.json") ||
        !code.includes("export default")
      )
        return;
      return { code: dailyHadithModuleCode(JSON.parse(readFileSync(id, "utf8"))), map: null };
    },
  };
}
