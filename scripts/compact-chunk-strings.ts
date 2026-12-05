import ts from "typescript";
import { compactStringFragments } from "./compact-string-fragments";
import { Buffer } from "node:buffer";
import { transformWithEsbuild, type Plugin } from "vite";

/** Intern repeated emitted literals without changing source data or public URLs. */
export function compactChunkStrings(code: string): string | undefined {
  const source = ts.createSourceFile("chunk.js", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  // TypeScript exposes parse diagnostics at runtime, outside SourceFile's public type.
  const diagnostics = (source as ts.SourceFile & { parseDiagnostics: readonly ts.Diagnostic[] }).parseDiagnostics;
  if (diagnostics.length) return;
  const identifiers = new Set<string>();
  const candidates = new Map<string, ts.StringLiteral[]>();
  let hasEval = false;
  function visit(node: ts.Node) {
    if (ts.isIdentifier(node)) identifiers.add(node.text);
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "eval")
      hasEval = true;
    if (ts.isStringLiteral(node)) {
      const parent = node.parent;
      const key =
        (ts.isPropertyAssignment(parent) ||
          ts.isMethodDeclaration(parent) ||
          ts.isPropertyDeclaration(parent) ||
          ts.isGetAccessorDeclaration(parent) ||
          ts.isSetAccessorDeclaration(parent)) &&
        parent.name === node;
      const module =
        ts.isImportDeclaration(parent) ||
        ts.isExportDeclaration(parent) ||
        ts.isImportSpecifier(parent) ||
        ts.isExportSpecifier(parent) ||
        (ts.isCallExpression(parent) && parent.expression.kind === ts.SyntaxKind.ImportKeyword);
      // Directives must remain literal expression statements in their scope.
      if (!key && !module && !ts.isExpressionStatement(parent)) {
        const literal = node.getText(source);
        if (literal.length >= 4) {
          const occurrences = candidates.get(literal) ?? [];
          occurrences.push(node);
          candidates.set(literal, occurrences);
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (hasEval) return;
  let next = 0;
  const declarations: string[] = [];
  const replacements: { start: number; end: number; name: string }[] = [];
  for (const [literal, nodes] of candidates) {
    if (nodes.length < 2) continue;
    let name: string;
    do name = `$${(next++).toString(36)}`;
    while (identifiers.has(name));
    // Count UTF-8 bytes, including the declaration and every replacement.
    // Minification normally shortens the getter name, so consider its best
    // case (one identifier plus two parentheses) before rejecting frequent UI
    // labels. The plugin compares the actual final UTF-8 bytes below and
    // discards the candidate if real name allocation does not save space.
    if ((nodes.length - 1) * Buffer.byteLength(literal) <= nodes.length * 3 + 21) continue;
    // Hoisted literal getters remain usable when an import cycle calls an
    // exported function before this module body runs. A const pool adds a TDZ.
    declarations.push(`function ${name}(){return ${literal}}`);
    for (const node of nodes) replacements.push({ start: node.getStart(source), end: node.end, name: `${name}()` });
  }
  if (!replacements.length) return;
  for (const { start, end, name } of replacements.sort((a, b) => b.start - a.start)) {
    // A preceding keyword needs separation (return"text" → return getter()).
    // The replacement ends in ')', which already separates following tokens,
    // including minified `in`/`instanceof`; punctuation needs no extra padding.
    const separator = /[\p{ID_Continue}$]/u.test(code.slice(Math.max(0, start - 1), start)) ? " " : "";
    code = code.slice(0, start) + separator + name + code.slice(end);
  }
  let insertion = 0;
  for (const statement of source.statements) {
    if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) break;
    insertion = statement.end;
  }
  return `${code.slice(0, insertion)};${declarations.join("")}${code.slice(insertion)}`;
}

export function compactChunkStringsPlugin(): Plugin {
  return {
    name: "azkar:compact-chunk-strings",
    apply: "build",
    enforce: "post",
    renderChunk: {
      order: "post",
      handler(code, _chunk, options) {
        // Keep source maps authoritative for diagnostic builds.
        if (options.sourcemap) return;
        const fragments = compactStringFragments(code);
        const candidates = new Set(
          [compactChunkStrings(code), fragments && (compactChunkStrings(fragments) ?? fragments)].filter(
            (candidate): candidate is string => Boolean(candidate),
          ),
        );
        if (!candidates.size) return;
        // Fragment sharing and whole-literal pooling have different minifier
        // costs. Compare both final encodings instead of assuming their order.
        return Promise.all(
          [...candidates].map((candidate) =>
            transformWithEsbuild(candidate, "chunk.js", {
              minify: true,
              charset: "utf8",
              target: "es2020",
              legalComments: "inline",
              sourcemap: false,
            }),
          ),
        ).then((results) => {
          const result = results.sort((a, b) => Buffer.byteLength(a.code) - Buffer.byteLength(b.code))[0]!;
          return Buffer.byteLength(result.code) < Buffer.byteLength(code)
            ? { code: result.code, map: null }
            : undefined;
        });
      },
    },
  };
}
