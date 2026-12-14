import { runInNewContext } from "node:vm";
import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { compactChunkStrings, compactChunkStringsPlugin, compactMultibyteStrings } from "./compact-chunk-strings.ts";

describe("emitted string compaction", () => {
  it("shares frequent four-character UI values while preserving exact output and rejecting growth", async () => {
    const code = `result=[${Array(60).fill('"word"').join(",")}];`;
    const compacted = compactChunkStrings(code);
    expect(compacted).toBeDefined();
    expect(Buffer.byteLength(compacted)).toBeLessThan(Buffer.byteLength(code));
    const result = await compactChunkStringsPlugin().renderChunk.handler(code, {}, {});
    expect(Buffer.byteLength(result.code)).toBeLessThan(Buffer.byteLength(code));
    const context = { result: null };
    runInNewContext(result.code, context);
    expect(Array.from(context.result)).toEqual(Array(60).fill("word"));
    expect(compactChunkStrings('result=["word","word"];')).toBeUndefined();
  });
  it("evaluates short repeated locale/tag labels by final minified bytes and leaves every value exact", async () => {
    const labels = Array.from({ length: 100 }, (_, index) => (index % 2 ? "ar" : "div"));
    const code = `export{};result=${JSON.stringify(labels)};`;
    const result = await compactChunkStringsPlugin().renderChunk.handler(code, {}, {});
    expect(result).toBeDefined();
    expect(Buffer.byteLength(result.code)).toBeLessThan(Buffer.byteLength(code));
    const context = { result: null };
    runInNewContext(result.code.replace(/export\s*\{\s*\};?/g, ""), context);
    expect(Array.from(context.result)).toEqual(labels);
    expect(compactChunkStrings('result=["ar","ar"];')).toBeUndefined();
  });
  it("compacts frequent shorter labels only when the emitted bytes shrink", () => {
    const code = `result=[${Array(30).fill('"same-label"').join(",")}];`;
    const compacted = compactChunkStrings(code);
    const context = { result: null };
    runInNewContext(compacted, context);
    expect(Array.from(context.result)).toEqual(Array(30).fill("same-label"));
    expect(Buffer.byteLength(compacted)).toBeLessThan(Buffer.byteLength(code));
    expect(compactChunkStrings('result=["same-label","same-label"];')).toBeUndefined();
  });
  it("preserves exact Arabic, escaping, object keys and local bindings while reducing bytes", () => {
    const value = 'نص عربي كامل مع علامات التشكيل: السَّلامُ عَلَيْكُمْ \\ "';
    const literal = JSON.stringify(value);
    const code = `"use strict";const $0="occupied";function read($1){return [${literal},${literal},$1]};result={${literal}:read($0),other:${literal}};`;
    const compacted = compactChunkStrings(code);
    const originalContext = { result: null };
    const compactContext = { result: null };
    runInNewContext(code, originalContext);
    runInNewContext(compacted, compactContext);
    expect(JSON.stringify(compactContext.result)).toBe(JSON.stringify(originalContext.result));
    expect(Buffer.byteLength(compacted)).toBeLessThan(Buffer.byteLength(code));
    expect(compacted).toMatch(/^"use strict";/);
    expect(compacted).toContain(`{${literal}:read($0)`);
    expect(compacted).toContain("function $2()");
  });

  it("retains static and dynamic import URLs, export paths and scoped directives", () => {
    const literal = '"./a-long-immutable-module-path.js"';
    const code = `import x from ${literal};export {x} from ${literal};const a=${literal},b=${literal},c=${literal},d=${literal};import(${literal});function strict(){"a-long-directive-that-must-stay";return a}`;
    const compacted = compactChunkStrings(code);
    expect(compacted).toContain(`import x from ${literal}`);
    expect(compacted).toContain(`export {x} from ${literal}`);
    expect(compacted).toContain(`import(${literal})`);
    expect(compacted).toContain('function strict(){"a-long-directive-that-must-stay";');
  });

  it("leaves small, unique, invalid and source-mapped chunks alone", () => {
    expect(compactChunkStrings('const a="short",b="short";')).toBeUndefined();
    expect(compactChunkStrings('const a="one unique sufficiently long value";')).toBeUndefined();
    expect(compactChunkStrings('const a="unfinished')).toBeUndefined();
    expect(
      compactChunkStrings('eval("code");const a="a sufficiently long value",b="a sufficiently long value";'),
    ).toBeUndefined();
    expect(compactChunkStringsPlugin().renderChunk.handler("code", {}, { sourcemap: true })).toBeUndefined();
  });

  it("preserves every value in the real audio catalogues", () => {
    for (const file of ["additionalAudio.data.json", "mushafAudio.data.json"]) {
      const json = readFileSync(`src/app/audio/${file}`, "utf8");
      const code = `result=${json};`;
      const context = { result: null };
      runInNewContext(compactChunkStrings(code) ?? code, context);
      expect(JSON.stringify(context.result)).toBe(JSON.stringify(JSON.parse(json)));
    }
  });

  it("retains named accessor keys and computed-key behavior", () => {
    const literal = '"a sufficiently long property value"';
    const code = `result={get ${literal}(){return ${literal}},[${literal}]:${literal}};`;
    const original = { result: null };
    const compacted = { result: null };
    runInNewContext(code, original);
    runInNewContext(compactChunkStrings(code), compacted);
    expect(JSON.stringify(compacted.result)).toBe(JSON.stringify(original.result));
  });

  it("retains token boundaries around minified return, throw, case, typeof and in", () => {
    const literal = '"a sufficiently long repeated value"';
    const code = `function value(){return${literal}}function fail(){throw${literal}}let caught;try{fail()}catch(e){caught=e}switch(value()){case${literal}:result=[caught,typeof${literal},${literal}in{[${literal}]:true}];break;default:throw Error("wrong case")}`;
    const original = { result: null };
    const compacted = { result: null };
    runInNewContext(code, original);
    runInNewContext(compactChunkStrings(code), compacted);
    expect(JSON.stringify(compacted.result)).toBe(JSON.stringify(original.result));
  });

  it("keeps exported functions callable before module evaluation, as in an import cycle", () => {
    const code =
      'function read(){return"an exact repeated value needed before module evaluation"}function other(){return"an exact repeated value needed before module evaluation"}';
    const original = { result: null };
    const compacted = { result: null };
    runInNewContext(`result=read();${code}`, original);
    runInNewContext(`result=read();${compactChunkStrings(code)}`, compacted);
    expect(compacted.result).toBe(original.result);
  });

  it("adds only necessary keyword separation to pooled calls", () => {
    const literal = '"a sufficiently long repeated value for token separation"';
    const code = `function value(){return${literal}}result=[${Array(8).fill(literal).join(",")},${literal}in{[${literal}]:true},value()];`;
    const compacted = compactChunkStrings(code);
    const before = { result: null };
    const after = { result: null };
    runInNewContext(code, before);
    runInNewContext(compacted, after);
    expect(JSON.stringify(after.result)).toBe(JSON.stringify(before.result));
    expect(compacted).toContain("return $0()");
    expect(compacted).toContain("result=[$0(),$0()");
    expect(compacted).toContain("$0()in{");
    expect(compacted).not.toContain(" $0() ");
  });
});

it("minifies generated getters while preserving their values", async () => {
  const code = `result=[${Array(30).fill('"same-label"').join(",")}];`;
  const result = await compactChunkStringsPlugin().renderChunk.handler(code, {}, {});
  const context = { result: null };
  runInNewContext(result.code, context);
  expect(Array.from(context.result)).toEqual(Array(30).fill("same-label"));
  expect(Buffer.byteLength(result.code)).toBeLessThan(Buffer.byteLength(code));
});

it("compacts multi-byte UTF-8 Arabic passages on non-entry chunks while preserving exact strings, emojis and import cycles", async () => {
  const azkarCorpus = readFileSync("src/app/content/inPrayerSupplications.ts", "utf8");
  const arabicSnippets = [...azkarCorpus.matchAll(/"([^"]*[\u0600-\u06FF]{8,}[^"]*)"/g)]
    .slice(0, 30)
    .map((match) => JSON.parse(match[0]))
    .join(" · ");
  const passage = `${arabicSnippets} 🌙 السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ ٱللَّهِ وَبَرَكَاتُهُ`;
  const code = `"use strict";function early(){return ${JSON.stringify(passage)}}const $u0="taken";result=[early(),$u0];`;
  const compacted = compactMultibyteStrings(code);
  expect(compacted).toBeDefined();
  expect(Buffer.byteLength(compacted)).toBeLessThan(Buffer.byteLength(code) - 1000);
  const originalCtx = { result: null };
  const compactCtx = { result: null };
  runInNewContext(`earlyValue=early();${code}`, originalCtx);
  runInNewContext(`earlyValue=early();${compacted}`, compactCtx);
  expect(compactCtx.earlyValue).toBe(originalCtx.earlyValue);
  expect(compactCtx.result).toEqual(originalCtx.result);

  const nonEntry = await compactChunkStringsPlugin().renderChunk.handler(code, { isEntry: false }, {});
  expect(nonEntry).toBeDefined();
  expect(Buffer.byteLength(nonEntry.code)).toBeLessThan(Buffer.byteLength(code) - 1000);
  const pluginCtx = { result: null };
  runInNewContext(nonEntry.code, pluginCtx);
  expect(pluginCtx.result).toEqual(originalCtx.result);

  // Entry chunks skip multibyte table decoding so startup remains unchanged.
  expect(compactChunkStringsPlugin().renderChunk.handler(code, { isEntry: true }, {})).toBeUndefined();
});

it("preserves repeated encoded passages, diacritics and surrogate pairs through final fragment sharing", async () => {
  const prefix = "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ وَسُبْحَانَ اللَّهِ الْعَظِيمِ 🌙 ".repeat(6);
  const passages = Array.from({ length: 70 }, (_, index) => prefix + index + " نهاية النص");
  const code = "result=" + JSON.stringify(passages) + ";";
  const result = await compactChunkStringsPlugin().renderChunk.handler(code, { isEntry: false }, {});
  expect(result).toBeDefined();
  expect(Buffer.byteLength(result.code)).toBeLessThan(Buffer.byteLength(code) - 4096);
  const context = { result: null };
  runInNewContext(result.code, context);
  expect(Array.from(context.result)).toEqual(passages);
});
