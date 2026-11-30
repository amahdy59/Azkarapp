import type { Plugin } from "vite";
import ts from "typescript";
import { Buffer } from "node:buffer";

/** Keep authored surah/juz records intact; omit repeated keys only in builds. */
function compactSurahMetadata(code: string, id: string) {
  const source = ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true);
  const edits: { start: number; end: number; value: string }[] = [];
  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      ["SURAHS", "JUZS"].includes(node.name.text) &&
      node.initializer &&
      ts.isArrayLiteralExpression(node.initializer)
    ) {
      const rows = node.initializer.elements;
      const first = rows[0];
      if (!first || !ts.isObjectLiteralExpression(first)) return;
      const keys = first.properties.map((property) =>
        ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) ? property.name.text : null,
      );
      if (keys.some((key) => key === null) || new Set(keys).size !== keys.length) return;
      const values: string[] = [];
      for (const row of rows) {
        if (!ts.isObjectLiteralExpression(row) || row.properties.length !== keys.length) return;
        const cells: string[] = [];
        for (const [index, property] of row.properties.entries()) {
          if (
            !ts.isPropertyAssignment(property) ||
            !ts.isIdentifier(property.name) ||
            property.name.text !== keys[index] ||
            !(ts.isStringLiteral(property.initializer) || ts.isNumericLiteral(property.initializer))
          )
            return;
          cells.push(property.initializer.getText(source));
        }
        values.push(`[${cells.join(",")}]`);
      }
      edits.push({
        start: node.initializer.getStart(source),
        end: node.initializer.end,
        value: `[${values.join(",")}].map(([${keys.join(",")}])=>({${keys.join(",")}}))`,
      });
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (!edits.length) return;
  for (const edit of edits.sort((a, b) => b.start - a.start))
    code = code.slice(0, edit.start) + edit.value + code.slice(edit.end);
  return { code, map: null };
}

/** Share identical repeated values in emitted code; reviewed authoring data stays intact. */
export function compactAudioLiterals(): Plugin {
  return {
    name: "azkar:compact-audio-literals",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (id.replaceAll("\\", "/").endsWith("/src/app/content/surahInfo.ts")) return compactSurahMetadata(code, id);
      if (
        !/\/src\/app\/(?:audio\/audioAssets(?:Core|Duas)|content\/azkarCore|i18n\/(?:ar|en))\.ts$/.test(
          id.replaceAll("\\", "/"),
        )
      )
        return;
      const source = ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true);
      const values = new Map<string, { start: number; end: number }[]>();
      const visit = (node: ts.Node) => {
        if (
          ts.isStringLiteral(node) &&
          ts.isPropertyAssignment(node.parent) &&
          node.parent.initializer === node &&
          Buffer.byteLength(node.text) > 2
        ) {
          const occurrences = values.get(node.text) ?? [];
          occurrences.push({ start: node.getStart(source), end: node.end });
          values.set(node.text, occurrences);
        }
        ts.forEachChild(node, visit);
      };
      visit(source);
      const edits: { start: number; end: number; name: string }[] = [];
      const declarations: string[] = [];
      let prefix = "__azkarAudioText";
      while (code.includes(prefix)) prefix += "_";
      for (const [value, occurrences] of values) {
        if (occurrences.length < 2) continue;
        // Allow frequent short metadata too, but require a net saving after
        // a conservative four-byte minified identifier and declaration cost.
        if (
          Buffer.byteLength(value) <= 16 &&
          (occurrences.length - 1) * Buffer.byteLength(JSON.stringify(value)) - 4 * occurrences.length - 12 <= 0
        )
          continue;
        const name = `${prefix}${declarations.length}`;
        declarations.push(`const ${name} = ${JSON.stringify(value)};`);
        edits.push(...occurrences.map((occurrence) => ({ ...occurrence, name })));
      }
      if (!edits.length) return;
      let compacted = code;
      for (const { start, end, name } of edits.sort((a, b) => b.start - a.start))
        compacted = compacted.slice(0, start) + name + compacted.slice(end);
      return { code: declarations.join("\n") + "\n" + compacted, map: null };
    },
  };
}
