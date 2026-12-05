import { Buffer } from "node:buffer";
/* global fetch, AbortSignal */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const OUT = path.join(ROOT, "output/tajweed-rendering-3");
export const PAGES = [1, 2, 3, 42, 106, 120, 121, 293, 477, 603, 604];
export const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
export function canonicalIndex(pages) {
  const index = new Map();
  for (const [page, verses] of pages)
    for (const verse of verses)
      for (const w of verse.w) {
        const key = `${verse.k}:${w[0]}`;
        if (index.has(key)) throw Error(`Duplicate canonical word ${key}`);
        index.set(key, { key, verse: verse.k, position: w[0], page, line: w[1], end: !!w[2], text: w[3], code: w[4] });
      }
  return index;
}
export function projectPage(page, responses, index) {
  const words = [],
    seen = new Set();
  for (const response of responses) {
    if (!Array.isArray(response.verses)) throw Error("Missing verses");
    for (const verse of response.verses)
      for (const w of verse.words ?? []) {
        if (w.page_number !== page) continue;
        const key = `${verse.verse_key}:${w.position}`,
          local = index.get(key);
        if (!local || seen.has(key)) throw Error(`Missing/duplicate identity ${key}`);
        if (local.text !== w.text_uthmani || local.end !== (w.char_type_name === "end"))
          throw Error(`Exact semantic mismatch ${key}`);
        if (
          !Number.isInteger(w.line_number) ||
          w.line_number < 1 ||
          w.line_number > 15 ||
          typeof w.code_v2 !== "string" ||
          !w.code_v2.trim()
        )
          throw Error(`Invalid glyph/layout ${key}`);
        // Only API glyph separators are removed; never normalize semantic Quran text.
        const code = w.code_v2.replaceAll(" ", "");
        if ([...code].some((c) => c.codePointAt(0) < 0xe000)) throw Error(`Unexpected glyph code ${key}`);
        seen.add(key);
        words.push({ ...local, page, line: w.line_number, code, rawCode: w.code_v2, sourceId: w.id });
      }
  }
  if (!words.length) throw Error("Empty page");
  return words;
}
export function comparePage(page, v4, index) {
  const v2 = [...index.values()].filter((w) => w.page === page);
  const keys = new Set(v4.map((w) => w.key)),
    old = new Set(v2.map((w) => w.key));
  return {
    page,
    v2Words: v2.length,
    v4Words: v4.length,
    incoming: [...keys].filter((k) => !old.has(k)),
    outgoing: [...old].filter((k) => !keys.has(k)),
    lineChanges: v4.filter((w) => index.get(w.key).line !== w.line).length,
    glyphChanges: v4.filter((w) => index.get(w.key).code?.replaceAll(" ", "") !== w.code).length,
    multipleGlyphWords: v4.filter((w) => [...w.code].length > 1).length,
  };
}
export function previewWords(html) {
  const result = [];
  for (const section of html
    .split(/data-line="(\d+)"/)
    .slice(1)
    .reduce((a, v, i, all) => {
      if (i % 2 === 0) a.push([Number(v), all[i + 1]]);
      return a;
    }, [])) {
    for (const m of section[1].matchAll(/<span\b([^>]*data-location="([\d:]+)"[^>]*)>([\s\S]*?)<\/span>/g)) {
      const text = m[3].replace(/<[^>]*>/g, "").replace(/\s/g, "");
      if (text) result.push({ key: m[2], line: section[0], code: text });
    }
  }
  return result;
}
async function acquire(url, file, records) {
  const target = path.join(OUT, "research", file);
  let bytes;
  try {
    bytes = await readFile(target);
  } catch {
    const r = await fetch(url, { signal: AbortSignal.timeout(25000) });
    if (!r.ok) throw Error(`${r.status}: ${url}`);
    bytes = Buffer.from(await r.arrayBuffer());
    await writeFile(target, bytes);
  }
  records.push({ file: `research/${file}`, url, bytes: bytes.length, sha256: sha(bytes) });
  return bytes;
}
export async function prepare() {
  await mkdir(path.join(OUT, "research"), { recursive: true });
  await mkdir(path.join(OUT, "assets"), { recursive: true });
  const local = await Promise.all(
    Array.from({ length: 604 }, async (_, i) => [
      i + 1,
      JSON.parse(await readFile(path.join(ROOT, `public/data/mushaf/${i + 1}.json`), "utf8")),
    ]),
  );
  const index = canonicalIndex(local),
    records = [],
    summaries = [],
    assets = {};
  for (const page of PAGES) {
    const responses = [];
    let next = 1;
    do {
      const url = `https://api.quran.com/api/v4/verses/by_page/${page}?mushaf=19&words=true&word_fields=code_v2,text_uthmani,page_number,line_number&per_page=50&page=${next}`;
      const data = JSON.parse(await acquire(url, `p${page}-api-${next}.json`, records));
      responses.push(data);
      next = data.pagination?.next_page;
    } while (next);
    const html = (
      await acquire(
        `https://qul.tarteel.ai/mushaf_layouts/19?page_number=${page}&view_type=preview`,
        `p${page}-preview.html`,
        records,
      )
    ).toString();
    const preview = previewWords(html);
    const listed = new Set(responses.flatMap((r) => r.verses.map((v) => v.verse_key)));
    const missingVerses = [...new Set(preview.map((w) => w.key.split(":").slice(0, 2).join(":")))].filter(
      (k) => !listed.has(k),
    );
    for (const key of missingVerses) {
      const url = `https://api.quran.com/api/v4/verses/by_key/${key}?mushaf=19&words=true&word_fields=code_v2,text_uthmani,page_number,line_number`;
      const data = JSON.parse(await acquire(url, `p${page}-missing-${key.replace(":", "-")}.json`, records));
      if (!data.verse || data.verse.verse_key !== key) throw Error("Missing keyed verse");
      responses.push({ verses: [data.verse] });
    }
    const v4 = projectPage(page, responses, index).sort((a, b) => {
        const x = a.key.split(":").map(Number),
          y = b.key.split(":").map(Number);
        return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
      }),
      v2 = [...index.values()].filter((w) => w.page === page);
    if (
      JSON.stringify(preview.map(({ key, code }) => ({ key, code }))) !==
      JSON.stringify(v4.map(({ key, code }) => ({ key, code })))
    )
      throw Error(`Primary glyph/identity preview differs page ${page}: ${preview.length}/${v4.length}`);
    const layoutDifferences = preview
      .filter((w, i) => w.line !== v4[i].line)
      .map((w) => ({ key: w.key, qulLine: w.line, apiLine: v4.find((x) => x.key === w.key).line }));
    // QUL candidate owns QUL preview layout; retain API layout differences as evidence.
    for (let i = 0; i < v4.length; i++) {
      v4[i].apiLine = v4[i].line;
      v4[i].line = preview[i].line;
    }
    const fonts = {
      v2: `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${page}.woff2`,
      v4: `https://static-cdn.tarteel.ai/qul/fonts/quran_fonts/v4-tajweed/woff2/p${page}.woff2`,
      colrv1: `https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p${page}.woff2`,
      svgLight: `https://verses.quran.foundation/fonts/quran/hafs/v4/ot-svg/light/woff2/p${page}.woff2`,
      svgDark: `https://verses.quran.foundation/fonts/quran/hafs/v4/ot-svg/dark/woff2/p${page}.woff2`,
    };
    for (const [variant, url] of Object.entries(fonts)) {
      const b = await acquire(url, `p${page}-${variant}.woff2`, records),
        file = `p${page}-${variant}.woff2`;
      await writeFile(path.join(OUT, "assets", file), b);
      assets[file] = { sha256: sha(b), bytes: b.length };
    }
    const data = Buffer.from(JSON.stringify({ page, v2, v4 })),
      file = `p${page}.json`;
    await writeFile(path.join(OUT, "assets", file), data);
    assets[file] = { sha256: sha(data), bytes: data.length };
    summaries.push({
      ...comparePage(page, v4, index),
      previewGlyphsMatch: true,
      layoutDifferences,
      missingFromPageResponse: missingVerses,
    });
    console.log(`Verified page ${page}: ${v2.length}/${v4.length} words`);
  }
  const report = {
    date: "2026-12-04",
    scope: "Local research samples only; no redistribution clearance",
    canonicalSha256: sha(JSON.stringify([...index.values()])),
    pages: summaries,
    records,
  };
  await writeFile(path.join(OUT, "source-audit.json"), JSON.stringify(report, null, 2));
  await writeFile(path.join(OUT, "assets/manifest.json"), JSON.stringify({ pages: PAGES, assets }));
  return report;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await prepare();
