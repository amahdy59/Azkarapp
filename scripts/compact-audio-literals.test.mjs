import { readFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import { expect, test } from "vitest";
import ts from "typescript";
import { transformWithEsbuild } from "vite";
import { compactAudioLiterals, compactAzkarRows } from "./compact-audio-literals.ts";
import { javascriptLiteral } from "./javascript-literal.ts";
import { BAQARAH_SURAH } from "../src/app/content/baqarahSurah";

function evaluate(code, require = () => ({ BAQARAH_SURAH })) {
  const compiled = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  new Function("exports", "require", compiled)(exports, require);
  return exports;
}

test("draft row packing preserves values, own keys, order and mutable independent objects while rejecting executable shapes", async () => {
  const id = "/repo/src/app/content/azkarCore.ts";
  const original = readFileSync("src/app/content/azkarCore.ts", "utf8");
  const packed = compactAzkarRows(original, id);
  const dependencies = {
    "./fastingRamadan": { FASTING_RAMADAN_AZKAR: [] },
    "./inPrayerSupplications": { IN_PRAYER_AZKAR: [] },
    "./contentReview": { applyContentReview: (rows) => rows },
  };
  const before = evaluate(original, (name) => dependencies[name]),
    after = evaluate(packed, (name) => dependencies[name]);
  expect(after.ALL_AZKAR).toEqual(before.ALL_AZKAR);
  after.ALL_AZKAR.forEach((row, i) => expect(Object.keys(row)).toEqual(Object.keys(before.ALL_AZKAR[i])));
  const [a, b] = await Promise.all([
    transformWithEsbuild(original, "core.ts", { minify: true }),
    transformWithEsbuild(packed, "core.ts", { minify: true }),
  ]);
  expect(Buffer.byteLength(b.code)).toBeLessThan(Buffer.byteLength(a.code) - 20000);
  for (const item of [
    "{get value(){return 1}}",
    "{...other}",
    "{[compute()]:1}",
    "{__proto__:null}",
    "{a:1,a:2}",
    "{value:run()}",
  ]) {
    const code = `const TEST_AZKAR=[${item},${item}];`;
    expect(compactAzkarRows(code, id)).toBe(code);
  }
  expect(compactAzkarRows(original, "/other.ts")).toBe(original);
  const nested = `const VALUE="constant";function scoped(VALUE){const TEST_AZKAR=[${Array.from({ length: 20 }, () => "{longRepeatedProperty:VALUE}").join(",")}];return TEST_AZKAR;}`;
  expect(compactAzkarRows(nested, id)).toBe(nested);
});

test.each(["fastingRamadan", "comprehensiveDuas", "inPrayerSupplications"])(
  "additional %s rows preserve exact content and exported order",
  (name) => {
    const source = readFileSync(`src/app/content/${name}.ts`, "utf8");
    const packed = compactAudioLiterals().transform(source, `/repo/src/app/content/${name}.ts`);
    expect(packed).toBeDefined();
    const dependency = () => ({ applyContentReview: (items) => items });
    expect(evaluate(packed.code, dependency)).toEqual(evaluate(source, dependency));
  },
);

test("leaves overflowing numeric source literals unchanged instead of serializing them as null", () => {
  const rows = Array(40).fill("{longRepeatedPropertyName:1e400,anotherRepeatedPropertyName:33}").join(",");
  const source = `export const TEST_AZKAR=[${rows}];`;
  expect(compactAzkarRows(source, "/repo/src/app/content/azkarCore.ts")).toBe(source);
  const metadata = `export const SURAHS=[${rows}];`;
  expect(compactAudioLiterals().transform(metadata, "/repo/src/app/content/surahInfo.ts")).toBeUndefined();
});

test("Masbaha row packing preserves every reviewed byte, key order, target and category result", () => {
  const source = readFileSync("src/app/content/authenticAzkar.ts", "utf8");
  const packed = compactAudioLiterals().transform(source, "/repo/src/app/content/authenticAzkar.ts");
  expect(packed).toBeDefined();
  const before = evaluate(source),
    after = evaluate(packed.code);
  expect(after.AUTHENTIC_AZKAR_COLLECTION).toEqual(before.AUTHENTIC_AZKAR_COLLECTION);
  after.AUTHENTIC_AZKAR_COLLECTION.forEach((row, i) =>
    expect(Object.keys(row)).toEqual(Object.keys(before.AUTHENTIC_AZKAR_COLLECTION[i])),
  );
  for (const language of ["ar", "en"])
    expect(after.getAuthenticZikrCategories(language)).toEqual(before.getAuthenticZikrCategories(language));
});

test.each(["Core", "Duas"])(
  "emitted %s audio assets retain every exact reviewed value and frozen catalogue",
  (kind) => {
    const id = `/repo/src/app/audio/audioAssets${kind}.ts`;
    const original = readFileSync(`src/app/audio/audioAssets${kind}.ts`, "utf8");
    const result = compactAudioLiterals().transform(original, id);
    expect(Buffer.byteLength(result.code)).toBeLessThan(Buffer.byteLength(original) - 20000);
    const before = evaluate(original),
      after = evaluate(result.code);
    expect(after).toEqual(before);
    expect(Object.isFrozen(Object.values(after)[0])).toBe(true);
  },
);

test("only build-owned audio value literals are interned, preserving syntax and escaped strings", () => {
  const plugin = compactAudioLiterals();
  expect(plugin.apply).toBe("build");
  expect(plugin.transform("export const x = 1", "/src/app/content/reviewed.ts")).toBeUndefined();
  const value = 'Quoted "Arabic: ذِكْر"\n'.repeat(10);
  const code = `const __azkarAudioText = 0; export const data = { first: ${javascriptLiteral(value)}, second: ${javascriptLiteral(value)}, unique: 'unchanged' };`;
  const transformed = plugin.transform(code, "C:\\repo\\src\\app\\audio\\audioAssetsCore.ts");
  expect(evaluate(transformed.code)).toEqual(evaluate(code));
});

test.each(["A repeated recording label for listeners", "Recording edition"])(
  "repeated labels are shared without changing %s",
  (value) => {
    const code = `export const data = { first: ${javascriptLiteral(value)}, second: ${javascriptLiteral(value)}, short: 'unchanged' };`;
    const transformed = compactAudioLiterals().transform(code, "/repo/src/app/audio/audioAssetsCore.ts");
    expect(transformed.code.split(value)).toHaveLength(2);
    expect(evaluate(transformed.code)).toEqual(evaluate(code));
  },
);

test("emitted Azkar data preserves the exact reviewed draft and its collection order", () => {
  const id = "/repo/src/app/content/azkarCore.ts";
  const original = readFileSync("src/app/content/azkarCore.ts", "utf8");
  const result = compactAudioLiterals().transform(original, id);
  const dependencies = {
    "./fastingRamadan": { FASTING_RAMADAN_AZKAR: [] },
    "./inPrayerSupplications": { IN_PRAYER_AZKAR: [] },
    "./contentReview": { applyContentReview: (drafts) => drafts },
  };
  const before = evaluate(original, (name) => dependencies[name]);
  const after = evaluate(result.code, (name) => dependencies[name]);
  expect(Buffer.byteLength(result.code)).toBeLessThan(Buffer.byteLength(original) - 25_000);
  for (const [name, data] of Object.entries(before)) {
    if (typeof data !== "function") expect(after[name], name).toEqual(data);
  }
});

test("frequent short metadata is shared but low-frequency tiny strings stay literal", () => {
  const values = Array.from({ length: 30 }, (_, index) => ({
    id: `unique-${index}`,
    reviewStatus: "approved",
    mimeType: "audio/mpeg",
    kind: "single",
  }));
  const original = `export const assets = ${javascriptLiteral(values)};`;
  const result = compactAudioLiterals().transform(original, "/repo/src/app/audio/audioAssetsCore.ts");
  expect(evaluate(result.code)).toEqual(evaluate(original));
  expect(result.code.match(/"approved"/g)).toHaveLength(1);
  expect(
    compactAudioLiterals().transform('export const data = {a:"one",b:"one"}', "/repo/src/app/audio/audioAssetsCore.ts"),
  ).toBeUndefined();
});

test.each(["ar", "en"])("emitted %s interface copy retains every exact localized value", async (language) => {
  const original = readFileSync(`src/app/i18n/${language}.ts`, "utf8");
  const result = compactAudioLiterals().transform(original, `/repo/src/app/i18n/${language}.ts`);
  expect(result).toBeDefined();
  expect(evaluate(result.code)).toEqual(evaluate(original));
  const [before, after] = await Promise.all([
    transformWithEsbuild(original, `${language}.ts`, { minify: true }),
    transformWithEsbuild(result.code, `${language}.ts`, { minify: true }),
  ]);
  expect(Buffer.byteLength(after.code)).toBeLessThan(Buffer.byteLength(before.code));
});

test("emitted surah/juz rows preserve every exact value, order and page lookup", async () => {
  const original = readFileSync("src/app/content/surahInfo.ts", "utf8");
  const result = compactAudioLiterals().transform(original, "/repo/src/app/content/surahInfo.ts");
  const dependency = () => ({ normalizeSearchText: (value) => value });
  const before = evaluate(original, dependency),
    after = evaluate(result.code, dependency);
  for (const [name, value] of Object.entries(before))
    if (typeof value !== "function") expect(after[name], name).toEqual(value);
  for (let page = 1; page <= 604; page++) {
    expect(after.getSurahNumberForPage(page)).toBe(before.getSurahNumberForPage(page));
    expect(after.getJuzNumberForPage(page)).toBe(before.getJuzNumberForPage(page));
  }
  const [plain, compact] = await Promise.all([
    transformWithEsbuild(original, "surahInfo.ts", { minify: true }),
    transformWithEsbuild(result.code, "surahInfo.ts", { minify: true }),
  ]);
  expect(Buffer.byteLength(compact.code)).toBeLessThan(Buffer.byteLength(plain.code) - 5000);
});

test("metadata packing refuses getters, reordered keys and executable initializers", () => {
  const plugin = compactAudioLiterals(),
    id = "/repo/src/app/content/surahInfo.ts";
  for (const rows of ["[{a:1,b:2},{b:3,a:4}]", "[{get a(){return 1}}]", "[{a:doSomething()}]"])
    expect(plugin.transform(`export const SURAHS=${rows}`, id)).toBeUndefined();
});

test.each(["fridayKahf", "baqarahSurah"])(
  "build packing preserves every %s text byte, page bound and property order",
  async (name) => {
    const original = readFileSync(`src/app/content/${name}.ts`, "utf8");
    const result = compactAudioLiterals().transform(original, `/repo/src/app/content/${name}.ts`);
    const dependency = (id) =>
      id === "./contentReview" ? { applyContentReview: (rows) => rows } : { BAQARAH_METADATA: {} };
    const before = evaluate(original, dependency),
      after = evaluate(result.code, dependency);
    expect(after).toEqual(before);
    expect(JSON.stringify(after)).toBe(JSON.stringify(before));
    const [plain, compact] = await Promise.all([
      transformWithEsbuild(original, `${name}.ts`, { minify: true }),
      transformWithEsbuild(result.code, `${name}.ts`, { minify: true }),
    ]);
    expect(Buffer.byteLength(compact.code)).toBeLessThan(Buffer.byteLength(plain.code) - 1000);
  },
);
