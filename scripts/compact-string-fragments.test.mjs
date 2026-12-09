import { runInNewContext } from "node:vm";
import { readFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import { expect, it } from "vitest";
import { compactStringFragments } from "./compact-string-fragments.ts";
import { compactChunkStringsPlugin } from "./compact-chunk-strings.ts";
it("preserves exact Unicode, whitespace, order, directives and evaluation while sharing prose", async () => {
  const passage =
    "اللَّهُمَّ اغْفِرْ لِي وارحمني واهدني وعافني وارزقني. Exact prose with punctuation, spaces and 🌙. ".repeat(4);
  const values = Array.from({ length: 20 }, (_, i) => `${i} prefix ${passage} suffix\n${i}`);
  const code = '"use strict";result=' + JSON.stringify(values) + ";";
  const result = await compactChunkStringsPlugin().renderChunk.handler(code, {}, {}),
    context = { result: null };
  expect(result).toBeDefined();
  runInNewContext(result.code, context);
  expect(Array.from(context.result)).toEqual(values);
  expect(Buffer.byteLength(result.code)).toBeLessThan(Buffer.byteLength(code) - 3000);
  expect(result.code).toMatch(/^"use strict"/);
  expect(compactStringFragments(code + 'eval("result");')).toBeUndefined();
});
it("round trips every actual core collection string and source field through fragment compaction", async () => {
  const original = readFileSync("src/app/content/azkarCore.ts", "utf8");
  // Production literal pooling runs on emitted JavaScript; test the actual
  // literal values without importing application state or substituting text.
  const ts = await import("typescript");
  const ast = ts.createSourceFile("core.ts", original, ts.ScriptTarget.Latest, true),
    values = [];
  const walk = (n) => {
    if (ts.isStringLiteral(n) && n.text.length > 160) values.push(n.text);
    ts.forEachChild(n, walk);
  };
  walk(ast);
  const code = "result=" + JSON.stringify(values) + ";",
    result = await compactChunkStringsPlugin().renderChunk.handler(code, {}, {}),
    context = {};
  runInNewContext(result.code, context);
  expect(Array.from(context.result)).toEqual(values);
});

it("compacts repeated fragments in JSX/call arguments and ternaries without altering keys, destructuring, or imports", async () => {
  const repeated = "ذكر الصباح اليومي المكتمل حالياً ";
  const callLines = Array.from(
    { length: 40 },
    (_, i) =>
      `fn(${i % 2 ? JSON.stringify(repeated + "A " + i) : JSON.stringify(repeated + "B " + i)},{"${repeated}key":${i}})`,
  ).join(",");
  const code = `const { "${repeated}destructured": d = ${JSON.stringify(repeated + "default")} } = source; import("${repeated}mod"); result = [${callLines}, d];`;
  const compacted = compactStringFragments(code);
  expect(compacted).toBeDefined();
  const captured = [];
  const fn = (label, obj) => {
    captured.push([label, obj]);
    return label;
  };
  const origCtx = { fn, source: {}, result: null };
  const nextCtx = { fn, source: {}, result: null };
  // Replace dynamic import(...) with a stub call before evaluating in vm.
  runInNewContext(code.replace(/import\(/g, "fn("), origCtx);
  runInNewContext(compacted.replace(/import\(/g, "fn("), nextCtx);
  expect(compacted).toContain(`{ "${repeated}destructured": d =`);
  expect(compacted).toContain(`import("${repeated}mod")`);
  expect(nextCtx.result).toEqual(origCtx.result);
});
