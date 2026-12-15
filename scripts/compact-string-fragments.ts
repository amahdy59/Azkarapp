import ts from "typescript";
import { Buffer } from "node:buffer";

/** Share exact repeated prose fragments; never normalize or rewrite their characters. */
export function compactStringFragments(code: string): string | undefined {
  if (code.length < 3000) return;
  const source = ts.createSourceFile("chunk.js", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  if ((source as ts.SourceFile & { parseDiagnostics: readonly ts.Diagnostic[] }).parseDiagnostics.length) return;
  const literals: ts.StringLiteral[] = [],
    identifiers = new Set<string>();
  let unsafe = false;
  const visit = (node: ts.Node) => {
    if (ts.isIdentifier(node)) identifiers.add(node.text);
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "eval") unsafe = true;
    // Localized prose and accessible descriptions appear across properties,
    // arrays, calls, and ternaries; exclude keys, module specifiers, and directives.
    if (ts.isStringLiteral(node) && node.text.length >= 16) {
      const parent = node.parent;
      const key =
        (ts.isPropertyAssignment(parent) ||
          ts.isMethodDeclaration(parent) ||
          ts.isPropertyDeclaration(parent) ||
          ts.isGetAccessorDeclaration(parent) ||
          ts.isSetAccessorDeclaration(parent)) &&
        parent.name === node;
      const bindingKey = ts.isBindingElement(parent) && parent.propertyName === node;
      const module =
        ts.isImportDeclaration(parent) ||
        ts.isExportDeclaration(parent) ||
        ts.isImportSpecifier(parent) ||
        ts.isExportSpecifier(parent) ||
        ("isImportAttribute" in ts && ts.isImportAttribute(parent)) ||
        (ts.isCallExpression(parent) && parent.expression.kind === ts.SyntaxKind.ImportKeyword);
      if (!key && !bindingKey && !module && !ts.isExpressionStatement(parent)) literals.push(node);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (unsafe || literals.length < 2) return;
  const candidates = new Map<string, Set<number>>();
  literals.forEach((literal, index) => {
    const isSlugOrPath = !/\s/u.test(literal.text) && (literal.text.includes("/") || literal.text.includes("-"));
    const words = isSlugOrPath
      ? [...literal.text.matchAll(/[^-/]+(?:\/|-)?|[/-]+/gu)]
      : [...literal.text.matchAll(/[^\s/]+(?:\/+|\s*)|\/+/gu)];
    const minPartBytes = literal.text.includes("/") || isSlugOrPath ? 12 : 16;
    for (const width of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24])
      for (let i = 0; i + width <= words.length; i++) {
        const start = words[i]!.index,
          end = words[i + width - 1]!.index + words[i + width - 1]![0].length;
        const part = literal.text.slice(start, end);
        if (Buffer.byteLength(part) < minPartBytes || part.length > 600) continue;
        const occurrences = candidates.get(part) ?? new Set<number>();
        occurrences.add(index);
        candidates.set(part, occurrences);
      }
  });
  const ranked = [...candidates]
    .map(([part, indices]) => ({
      part,
      indices,
      score: (indices.size - 1) * Buffer.byteLength(JSON.stringify(part)) - indices.size * 6 - 20,
    }))
    .filter((c) => c.score > 16)
    .sort((a, b) => b.score - a.score);
  const pieces: (string | { name: string })[][] = literals.map((l) => [l.text]),
    declarations: string[] = [];
  let sequence = 0;
  for (const { part, indices } of ranked) {
    const available = [...indices].filter((index) =>
      pieces[index]!.some((piece) => typeof piece === "string" && piece.includes(part)),
    );
    if ((available.length - 1) * Buffer.byteLength(JSON.stringify(part)) - available.length * 6 < 16) continue;
    let name: string;
    do name = `$fragment${sequence++}`;
    while (identifiers.has(name));
    declarations.push(`function ${name}(){return ${JSON.stringify(part)}}`);
    for (const index of available)
      pieces[index] = pieces[index]!.flatMap((piece) => {
        if (typeof piece !== "string" || !piece.includes(part)) return [piece];
        return piece.split(part).flatMap((text, i) => (i ? [{ name }, text] : [text]));
      });
    if (declarations.length >= 1500) break;
  }
  if (!declarations.length) return;
  for (let i = literals.length - 1; i >= 0; i--) {
    if (pieces[i]!.length === 1) continue;
    const expression = pieces[i]!.filter((p) => p !== "")
      .map((p) => (typeof p === "string" ? JSON.stringify(p) : `${p.name}()`))
      .join("+");
    code = code.slice(0, literals[i]!.getStart(source)) + `(${expression})` + code.slice(literals[i]!.end);
  }
  let insertion = 0;
  for (const statement of source.statements) {
    if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) break;
    insertion = statement.end;
  }
  return code.slice(0, insertion) + ";" + declarations.join("") + code.slice(insertion);
}
