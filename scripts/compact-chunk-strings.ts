import ts from "typescript";
import { compactStringFragments } from "./compact-string-fragments";
import { Buffer } from "node:buffer";
import { gzipSync } from "node:zlib";
import { transformWithEsbuild, type Plugin } from "vite";

function isNonCompactedStringNode(node: ts.StringLiteral): boolean {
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
  return key || module || ts.isExpressionStatement(parent);
}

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
    if (ts.isStringLiteral(node) && !isNonCompactedStringNode(node)) {
      const literal = node.getText(source);
      if (literal.length >= 4) {
        const occurrences = candidates.get(literal) ?? [];
        occurrences.push(node);
        candidates.set(literal, occurrences);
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

const SAFE_ASCII = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index))
  .filter((character) => character !== '"' && character !== "\\" && character !== "`")
  .join("");

/** Encode multi-byte UTF-8 string literals with a hoisted one-byte ASCII alphabet table. */
export function compactMultibyteStrings(code: string): string | undefined {
  const source = ts.createSourceFile("chunk.js", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const diagnostics = (source as ts.SourceFile & { parseDiagnostics: readonly ts.Diagnostic[] }).parseDiagnostics;
  if (diagnostics.length) return;
  const identifiers = new Set<string>();
  const literals: ts.StringLiteral[] = [];
  let hasEval = false;
  function visit(node: ts.Node) {
    if (ts.isIdentifier(node)) identifiers.add(node.text);
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "eval")
      hasEval = true;
    if (ts.isStringLiteral(node) && !isNonCompactedStringNode(node)) {
      if (Buffer.byteLength(node.text) - node.text.length >= 12) literals.push(node);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (hasEval || !literals.length) return;

  const frequencies = new Map<string, number>();
  for (const node of literals) {
    for (const character of node.text) frequencies.set(character, (frequencies.get(character) ?? 0) + 1);
  }
  const sorted = [...frequencies.entries()].sort((a, b) => b[1] - a[1]).map(([character]) => character);
  const base = SAFE_ASCII.length;
  const leads = Math.ceil(Math.max(0, sorted.length - base) / (base - 1));
  const direct = base - leads;
  if (direct < 48) return;

  const table = new Map<string, string>();
  sorted.forEach((character, index) => {
    if (index < direct) {
      table.set(character, SAFE_ASCII[index]!);
    } else {
      const offset = index - direct;
      table.set(character, SAFE_ASCII[direct + Math.floor(offset / base)]! + SAFE_ASCII[offset % base]!);
    }
  });

  let next = 0;
  const uniqueId = () => {
    let name: string;
    do name = `$u${(next++).toString(36)}`;
    while (identifiers.has(name));
    identifiers.add(name);
    return name;
  };
  const decodeFn = uniqueId();
  const tableVar = uniqueId();
  const alphabetVar = uniqueId();

  const edits: { start: number; end: number; encoded: string }[] = [];
  let estimatedGain = 0;
  for (const node of literals) {
    let encoded = "";
    for (const character of node.text) encoded += table.get(character)!;
    const encodedLiteral = JSON.stringify(encoded);
    const originalLiteral = node.getText(source);
    const saved = Buffer.byteLength(originalLiteral) - (Buffer.byteLength(encodedLiteral) + 5);
    if (saved > 4) {
      edits.push({ start: node.getStart(source), end: node.end, encoded: encodedLiteral });
      estimatedGain += saved;
    }
  }
  const helper = `var ${tableVar},${alphabetVar};function ${decodeFn}(p){if(!${tableVar}){const s=${JSON.stringify(SAFE_ASCII)};${alphabetVar}=[...${JSON.stringify(sorted.join(""))}];${tableVar}=new Uint8Array(128);for(let i=0;i<s.length;i++)${tableVar}[s.charCodeAt(i)]=i}let o="",i=0;while(i<p.length){const c=${tableVar}[p.charCodeAt(i++)];o+=c<${direct}?${alphabetVar}[c]:${alphabetVar}[${direct}+(c-${direct})*${base}+${tableVar}[p.charCodeAt(i++)]]}return o}`;
  if (!edits.length || estimatedGain <= Buffer.byteLength(helper) + 256) return;

  for (const { start, end, encoded } of edits.sort((a, b) => b.start - a.start)) {
    const separator = /[\p{ID_Continue}$]/u.test(code.slice(Math.max(0, start - 1), start)) ? " " : "";
    code = `${code.slice(0, start)}${separator}${decodeFn}(${encoded})${code.slice(end)}`;
  }
  let insertion = 0;
  for (const statement of source.statements) {
    if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) break;
    insertion = statement.end;
  }
  return `${code.slice(0, insertion)};${helper};${code.slice(insertion)}`;
}

export function compactChunkStringsPlugin(): Plugin {
  return {
    name: "azkar:compact-chunk-strings",
    apply: "build",
    enforce: "post",
    renderChunk: {
      order: "post",
      handler(code, chunk, options) {
        // Keep source maps authoritative for diagnostic builds.
        if (options.sourcemap) return;
        const pooled = compactChunkStrings(code);
        const fragments = compactStringFragments(code);
        const pooledFragments = fragments ? (compactChunkStrings(fragments) ?? fragments) : undefined;
        const plainCandidates = new Set(
          [pooled, pooledFragments].filter((candidate): candidate is string => Boolean(candidate)),
        );
        const isEntry = Boolean((chunk as { isEntry?: boolean } | undefined)?.isEntry);
        const multibyteCandidates = isEntry
          ? []
          : [
              compactMultibyteStrings(code),
              compactMultibyteStrings(pooled ?? code),
              pooledFragments && compactMultibyteStrings(pooledFragments),
            ].filter((candidate): candidate is string => Boolean(candidate));
        if (!plainCandidates.size && !multibyteCandidates.length) return;

        // Fragment sharing, whole-literal pooling and multibyte table encoding
        // have different minifier and gzip costs; measure actual emitted bytes.
        const encodedFragments = multibyteCandidates
          .map((candidate) => compactStringFragments(candidate))
          .filter((candidate): candidate is string => Boolean(candidate));
        const allEntries = [
          ...[...plainCandidates].map((candidate) => ({ candidate, multibyte: false })),
          ...[...new Set([...multibyteCandidates, ...encodedFragments])].map((candidate) => ({
            candidate,
            multibyte: true,
          })),
        ];
        return Promise.all(
          allEntries.map(({ candidate, multibyte }) =>
            transformWithEsbuild(candidate, "chunk.js", {
              minify: true,
              charset: "utf8",
              target: "es2020",
              legalComments: "inline",
              sourcemap: false,
            }).then((result) => ({ code: result.code, multibyte })),
          ),
        ).then((results) => {
          const originalBytes = Buffer.byteLength(code);
          const originalGzip = gzipSync(code).byteLength;
          const plainBest = results
            .filter((item) => !item.multibyte)
            .sort((a, b) => Buffer.byteLength(a.code) - Buffer.byteLength(b.code))[0];
          const plainCeiling = plainBest ? Math.min(originalBytes, Buffer.byteLength(plainBest.code)) : originalBytes;
          const eligible = results.filter(
            (item) =>
              !item.multibyte ||
              (Buffer.byteLength(item.code) <= plainCeiling - 512 &&
                gzipSync(item.code).byteLength <= originalGzip + 64),
          );
          const best = eligible.sort((a, b) => Buffer.byteLength(a.code) - Buffer.byteLength(b.code))[0];
          return best && Buffer.byteLength(best.code) < originalBytes ? { code: best.code, map: null } : undefined;
        });
      },
    },
  };
}
