import type { Plugin } from "vite";
import ts from "typescript";
import { Buffer } from "node:buffer";
import { javascriptLiteral } from "./javascript-literal";

/** Repeated draft field names need not be shipped once for every devotional item. */
export function compactAzkarRows(code: string, id: string): string {
  if (
    !/\/src\/app\/content\/(azkarCore|fastingRamadan|comprehensiveDuas|inPrayerSupplications|authenticAzkar)\.ts$/.test(
      id.replaceAll("\\", "/"),
    )
  )
    return code;
  const source = ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true);
  const literalBindings = new Set<string>();
  for (const statement of source.statements)
    if (ts.isVariableStatement(statement) && statement.declarationList.flags & ts.NodeFlags.Const)
      for (const declaration of statement.declarationList.declarations)
        if (ts.isIdentifier(declaration.name) && declaration.initializer && ts.isStringLiteral(declaration.initializer))
          literalBindings.add(declaration.name.text);
  const shapes: string[][] = [];
  const edits: { start: number; end: number; value: string }[] = [];
  let helper = "__azkarDraftRow";
  while (code.includes(helper)) helper += "_";
  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isVariableDeclarationList(node.parent) &&
      ts.isVariableStatement(node.parent.parent) &&
      ts.isSourceFile(node.parent.parent.parent) &&
      ts.isIdentifier(node.name) &&
      (node.name.text.endsWith("_AZKAR") ||
        node.name.text === "COMPREHENSIVE_DUA_DRAFTS" ||
        node.name.text === "AUTHENTIC_AZKAR_COLLECTION") &&
      node.initializer &&
      ts.isArrayLiteralExpression(node.initializer) &&
      node.initializer.elements.length > 1
    ) {
      const rows: string[] = [];
      const localShapes = shapes.map((keys) => [...keys]);
      for (const row of node.initializer.elements) {
        if (!ts.isObjectLiteralExpression(row)) return;
        const keys: string[] = [],
          values: string[] = [];
        for (const property of row.properties) {
          if (
            !ts.isPropertyAssignment(property) ||
            !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))
          )
            return;
          const value = property.initializer;
          if (!(
            ts.isStringLiteral(value) ||
            ts.isNumericLiteral(value) ||
            (ts.isIdentifier(value) && literalBindings.has(value.text)) ||
            [ts.SyntaxKind.TrueKeyword, ts.SyntaxKind.FalseKeyword, ts.SyntaxKind.NullKeyword].includes(value.kind)
          ))
            return;
          const key = property.name.text;
          if (key === "__proto__" || keys.includes(key)) return;
          if (ts.isNumericLiteral(value) && !Number.isFinite(Number(value.text))) return;
          keys.push(key);
          values.push(
            ts.isStringLiteral(value)
              ? javascriptLiteral(value.text)
              : ts.isNumericLiteral(value)
                ? javascriptLiteral(Number(value.text))
                : value.getText(source),
          );
        }
        let index = localShapes.findIndex((shape) => JSON.stringify(shape) === JSON.stringify(keys));
        if (index < 0) index = localShapes.push(keys) - 1;
        rows.push(`${helper}(${index},[${values.join(",")}])`);
      }
      const value = `[${rows.join(",")}]`;
      if (Buffer.byteLength(value) + 256 >= Buffer.byteLength(node.initializer.getText(source))) return;
      shapes.splice(0, shapes.length, ...localShapes);
      edits.push({ start: node.initializer.getStart(source), end: node.initializer.end, value });
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (!edits.length) return code;
  for (const edit of edits.sort((a, b) => b.start - a.start))
    code = code.slice(0, edit.start) + edit.value + code.slice(edit.end);
  const plain = `const ${helper}Keys=${javascriptLiteral(shapes)};function ${helper}(shape,values){return Object.fromEntries(${helper}Keys[shape].map((key,index)=>[key,values[index]]));}\n${code}`;
  // Different property orders can share field names without changing own-key order.
  const fields = [...new Set(shapes.flat())];
  const orders = shapes.map((shape) => shape.map((key) => fields.indexOf(key)));
  const indexed = `const ${helper}Fields=${javascriptLiteral(fields)},${helper}Keys=${javascriptLiteral(orders)};function ${helper}(shape,values){return Object.fromEntries(${helper}Keys[shape].map((key,index)=>[${helper}Fields[key],values[index]]));}\n${code}`;
  return Buffer.byteLength(indexed) < Buffer.byteLength(plain) ? indexed : plain;
}

/** Keep authored Qur'an records intact; omit repeated keys only in builds. */
function compactSurahMetadata(code: string, id: string) {
  const source = ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true);
  const edits: { start: number; end: number; value: string }[] = [];
  const visit = (node: ts.Node) => {
    const selected =
      (ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        ["SURAHS", "JUZS", "VERSES"].includes(node.name.text)) ||
      (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name) && node.name.text === "mushafPages");
    let initializer = selected ? (node as ts.VariableDeclaration | ts.PropertyAssignment).initializer : undefined;
    if (initializer && ts.isAsExpression(initializer)) initializer = initializer.expression;
    if (initializer && ts.isArrayLiteralExpression(initializer)) {
      const rows = initializer.elements;
      const first = rows[0];
      if (!first || !ts.isObjectLiteralExpression(first)) return;
      const keys = first.properties.map((property) =>
        ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) ? property.name.text : null,
      );
      if (keys.some((key) => key === null || key === "__proto__") || new Set(keys).size !== keys.length) return;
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
          if (ts.isNumericLiteral(property.initializer) && !Number.isFinite(Number(property.initializer.text))) return;
          cells.push(
            ts.isStringLiteral(property.initializer)
              ? javascriptLiteral(property.initializer.text)
              : javascriptLiteral(Number(property.initializer.text)),
          );
        }
        values.push(`[${cells.join(",")}]`);
      }
      edits.push({
        start: initializer.getStart(source),
        end: initializer.end,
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
      const originalCode = code;
      code = compactAzkarRows(code, id);
      if (/\/src\/app\/content\/(surahInfo|fridayKahf|baqarahSurah)\.ts$/.test(id.replaceAll("\\", "/")))
        return compactSurahMetadata(code, id);
      if (
        !/\/src\/app\/(?:audio\/audioAssets(?:Core|Duas)|content\/(?:azkarCore|fastingRamadan|comprehensiveDuas|inPrayerSupplications|authenticAzkar)|i18n\/(?:ar|en))\.ts$/.test(
          id.replaceAll("\\", "/"),
        )
      )
        return;
      const source = ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true);
      const values = new Map<string, { start: number; end: number }[]>();
      const visit = (node: ts.Node) => {
        if (
          ts.isStringLiteral(node) &&
          ((ts.isPropertyAssignment(node.parent) && node.parent.initializer === node) ||
            ts.isArrayLiteralExpression(node.parent)) &&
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
        declarations.push(`const ${name} = ${javascriptLiteral(value)};`);
        edits.push(...occurrences.map((occurrence) => ({ ...occurrence, name })));
      }
      if (!edits.length) return code !== originalCode ? { code, map: null } : undefined;
      let compacted = code;
      for (const { start, end, name } of edits.sort((a, b) => b.start - a.start))
        compacted = compacted.slice(0, start) + name + compacted.slice(end);
      return { code: declarations.join("\n") + "\n" + compacted, map: null };
    },
  };
}
