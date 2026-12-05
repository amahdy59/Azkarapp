/* global fetch, AbortSignal */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT, canonicalIndex } from "./prepare.mjs";
const BASE = "https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2";
export const FULL_OUT = path.join(ROOT, "output/tajweed-phase4");
export function fontUrl(page) {
  if (!Number.isInteger(page) || page < 1 || page > 604) throw Error("Invalid page");
  return `${BASE}/p${page}.woff2`;
}
export function validateWoff2(bytes) {
  if (
    bytes.length < 48 ||
    bytes.length > 500000 ||
    bytes.readUInt32BE(0) !== 0x774f4632 ||
    bytes.readUInt32BE(8) !== bytes.length ||
    !bytes.readUInt16BE(12)
  )
    throw Error("Invalid WOFF2");
  return bytes;
}
async function acquireFont(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}; stopped without retry`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt || String(error.message).startsWith("HTTP")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}
export async function confirmEdition() {
  await mkdir(path.join(FULL_OUT, "fonts"), { recursive: true });
  const pages = await Promise.all(
    Array.from({ length: 604 }, async (_, i) => [
      i + 1,
      JSON.parse(await readFile(path.join(ROOT, `public/data/mushaf/${i + 1}.json`), "utf8")),
    ]),
  );
  const index = canonicalIndex(pages);
  const queue = Array.from({ length: 604 }, (_, i) => i + 1),
    records = [];
  let failed;
  async function worker() {
    while (queue.length && !failed) {
      const page = queue.shift(),
        url = fontUrl(page),
        target = path.join(FULL_OUT, `fonts/p${page}.woff2`);
      try {
        let bytes;
        try {
          bytes = await readFile(target);
        } catch {
          try {
            bytes = await readFile(path.join(ROOT, `output/tajweed-rendering-3/assets/p${page}-colrv1.woff2`));
          } catch {
            bytes = await acquireFont(url);
          }
          validateWoff2(bytes);
          await writeFile(target, bytes);
        }
        validateWoff2(bytes);
        records.push({ page, url, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") });
        if (records.length % 25 === 0) console.log(`Verified ${records.length}/604 font containers`);
      } catch (e) {
        failed = Error(`Page ${page}: ${e.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker));
  if (failed) throw failed;
  records.sort((a, b) => a.page - b.page);
  const report = {
    date: "2026-12-04",
    provider: "Quran Foundation documented V4 COLR endpoint",
    status: "research-only; account and content-sync prerequisites are not inferred",
    canonicalSha256: createHash("sha256")
      .update(JSON.stringify([...index.values()]))
      .digest("hex"),
    records,
  };
  await writeFile(path.join(FULL_OUT, "edition-acquisition.json"), JSON.stringify(report, null, 2));
  console.log(`604 font containers, ${records.reduce((n, r) => n + r.bytes, 0)} bytes; no public resource writes`);
  return report;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await confirmEdition();
