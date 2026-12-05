import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { Buffer } from "node:buffer";
import ts from "typescript";
import { it, expect } from "vitest";
import { compactChunkStringsPlugin } from "./compact-chunk-strings.ts";
it("retains all actual bilingual Tajweed labels and source URLs after short-fragment pooling", async () => {
  const files = ["src/app/i18n/tajweedPages.ts", "src/app/i18n/tajweed.ts"];
  const values = [];
  for (const file of files) {
    const ast = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const visit = (n) => {
      if (ts.isStringLiteral(n)) values.push(n.text);
      ts.forEachChild(n, visit);
    };
    visit(ast);
  }
  const code = '"use strict";result=' + JSON.stringify(values) + ";";
  const result = await compactChunkStringsPlugin().renderChunk.handler(code, {}, {});
  const context = { result: null };
  runInNewContext(result?.code ?? code, context);
  expect(Array.from(context.result)).toEqual(values);
  if (result) expect(Buffer.byteLength(result.code)).toBeLessThan(Buffer.byteLength(code));
});
it("short fragments preserve escapes, combining marks and module/directive/property identity", async () => {
  const phrase = "صفحات الألوان المحفوظة";
  const values = Array.from({ length: 80 }, (_, i) => `${phrase} ${i} \n\t أَلفُ \\ "quoted" 🌙`);
  const code = '"use strict";result=' + JSON.stringify({ [phrase]: values }) + ";";
  const result = await compactChunkStringsPlugin().renderChunk.handler(code, {}, {}),
    context = { result: null };
  runInNewContext(result?.code ?? code, context);
  expect(Object.keys(context.result)).toEqual([phrase]);
  expect(Array.from(context.result[phrase])).toEqual(values);
});
