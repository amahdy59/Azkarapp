import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { javascriptLiteral } from "./javascript-literal.ts";

it("keeps HTML delimiters, line separators, quotes and code-looking strings inert without losing values", () => {
  const value = {
    text: '</script><script>globalThis.injected=true</script> "\\\n\u2028\u2029 عَرَبِيّ 🌙',
    nested: [null, true, 42],
  };
  const literal = javascriptLiteral(value);
  expect(literal).not.toContain("<");
  expect(literal).not.toMatch(/[\u2028\u2029]/u);
  const context = { injected: false };
  runInNewContext(`result=${literal};`, context);
  expect(context.injected).toBe(false);
  expect(JSON.parse(JSON.stringify(context.result))).toEqual(value);
});

it("rejects values that cannot be represented as JSON", () => {
  expect(() => javascriptLiteral(undefined)).toThrow(TypeError);
});
