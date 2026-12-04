import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";
import { normalizePrimaryWords } from "./compare-book-primary-passages.mjs";

export const currentReadingAuditPath = "docs/learning/audit/current-reading-audit-2026-12-04.json";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const hash = (value) => createHash("sha256").update(value).digest("hex");
const text = (node) => (typeof node === "string" ? node : node.children.map(text).join(""));

/** Authoring evidence for the exact text the reader displays, retaining every original node. */
export function projectCurrentBookPack(original, resource, changes) {
  const edits = changes.filter(
    (change) => change.resourceId === resource.id && change.packSha256 === resource.pack.sha256,
  );
  const targets = new Map();
  for (const edit of edits) {
    const key = `${edit.unitId}:${edit.nodePath.join(".")}`;
    if (targets.has(key)) throw new Error("Duplicate current-reading correction target");
    const unit = original.units.find((unit) => unit.id === edit.unitId);
    let node = unit ? { children: unit.nodes } : null;
    for (const index of edit.nodePath) node = node?.children?.[index];
    if (node === undefined || node === null || text(node) !== edit.before || hash(edit.before) !== edit.beforeSha256)
      throw new Error("Changed current-reading correction target");
    targets.set(key, edit);
  }
  const visit = (node, unitId, path) => {
    const edit = targets.get(`${unitId}:${path.join(".")}`);
    if (edit) return typeof node === "string" ? edit.after : { ...node, children: [edit.after] };
    return typeof node === "string"
      ? node
      : { ...node, children: node.children.map((child, index) => visit(child, unitId, [...path, index])) };
  };
  return {
    ...original,
    units: original.units.map((unit) => {
      const nodes = unit.nodes.map((node, index) => visit(node, unit.id, [index]));
      return { ...unit, nodes, text: nodes.map(text).join(" ").replace(/\s+/g, " ").trim() };
    }),
  };
}

export function buildCurrentReadingAudit() {
  const inputs = [
    "src/app/learning/catalogue.json",
    "src/app/learning/readingCorrections.json",
    "src/app/learning/sourceNotes.json",
    "docs/learning/source-editions/umrah-full-runtime.json",
    "docs/learning/audit/primary-source-snapshots-2026-11-29.json",
    "docs/learning/audit/supplementary-primary-sources-2026-11-29.json",
    "docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json",
    "docs/learning/source-editions/english-source-runtime.json",
  ];
  const catalogue = read(inputs[0]);
  const changes = read(inputs[1]).changes;
  const notes = read(inputs[2]);
  const full = read(inputs[3]).pack;
  const editions = [
    ...catalogue,
    { id: "dalil-al-mutamir-full", language: "ar", pack: { sha256: full[0], path: `${full[0]}.${full[2]}` } },
    ...read(inputs[7]).map((resource) => ({
      id: resource.id,
      language: "en",
      pack: { sha256: resource.pack[0], path: `${resource.pack[0]}.${resource.pack[2]}` },
    })),
  ];
  const sources = new Map(
    Object.entries(read(inputs[6]))
      .filter(([id, source]) => !id.startsWith("hisn:") && source.arabicWithChain)
      .map(([id, source]) => [id, { id, ...source }]),
  );
  for (const file of inputs.slice(4, 6))
    for (const source of read(file).records) {
      if (source.arabicSha256 && hash(source.arabicWithChain) !== source.arabicSha256)
        throw new Error("Changed primary Arabic evidence");
      sources.set(source.id, source);
    }
  const normalized = [...sources.values()].map((source) => ({
    id: source.id,
    words: ` ${normalizePrimaryWords(source.arabicWithChain)} `,
  }));
  const comparisonCache = new Map();
  const match = (body) => {
    const words = normalizePrimaryWords(body);
    if (!comparisonCache.has(words))
      comparisonCache.set(
        words,
        words.split(" ").length < 4
          ? []
          : normalized.filter((source) => source.words.includes(` ${words} `)).map((source) => source.id),
      );
    return comparisonCache.get(words);
  };
  const books = editions.map((resource) => {
    const file = `docs/learning/assets/${resource.pack.path}`;
    const bytes = fs.readFileSync(file);
    if (hash(bytes) !== resource.pack.sha256) throw new Error("Changed current-reading pack");
    const original = JSON.parse(gunzipSync(bytes));
    const current = projectCurrentBookPack(original, resource, changes);
    const units = current.units.map((unit, unitIndex) => {
      const paragraphs = [];
      const visit = (node, path) => {
        if (typeof node === "string") return;
        const nestedParagraph = (value) =>
          typeof value !== "string" && (value.tag === "p" || value.children.some(nestedParagraph));
        if (
          (node.tag === "p" || /^h[1-6]$/.test(node.tag) || node.tag === "li") &&
          !node.children.some(nestedParagraph)
        ) {
          const body = text(node).trim();
          if (body) {
            const quotes = [...body.matchAll(/«([^«»]+)»/g)].map((value) => value[1]);
            const completePrimaryMatches = match(body);
            paragraphs.push({
              nodePath: path,
              originalTextSha256: hash(
                text(
                  path.reduce((target, index) => target.children[index], { children: original.units[unitIndex].nodes }),
                ),
              ),
              text: body,
              textSha256: hash(body),
              unitSourceNoteIds: notes
                .filter((note) =>
                  note.bindings.some(
                    (binding) =>
                      binding.resourceId === resource.id &&
                      binding.unitId === unit.id &&
                      binding.packSha256 === resource.pack.sha256,
                  ),
                )
                .map((note) => note.id),
              appliedCorrectionIds: changes
                .filter(
                  (edit) =>
                    edit.resourceId === resource.id &&
                    edit.packSha256 === resource.pack.sha256 &&
                    edit.unitId === unit.id &&
                    path.every((index, offset) => edit.nodePath[offset] === index),
                )
                .map((edit) => edit.id),
              completePrimaryMatches,
              quotations: quotes.map((quote) => ({ text: quote, completePrimaryMatches: match(quote) })),
              referenceAcceptance: "not-inferred-from-wording-match",
            });
          }
          return;
        }
        node.children.forEach((child, index) => visit(child, [...path, index]));
      };
      unit.nodes.forEach((node, index) => visit(node, [index]));
      return { unitId: unit.id, sourcePage: unit.sourcePage, textSha256: hash(unit.text), paragraphs };
    });
    return { id: resource.id, language: resource.language, packSha256: resource.pack.sha256, units };
  });
  return {
    schema: 1,
    date: "2026-12-04",
    status: "current-reader-wording-inventory-semantic-audit-open",
    method:
      "Checksum-verify each current Arabic/English pack, validate every correction target before projecting any edit, then inventory semantic reading paragraphs and complete normalized primary matches. The historical source-wording comparison remains separate. Matching ignores vowels/punctuation and cannot accept attribution, grades, repetition, benefits, fiqh, complete translation or independent review. Cross-page quotations, unbracketed claims, captions and short excerpts still need semantic inspection; no match does not mean inauthentic. English is inventoried but never compared as if it were Arabic.",
    inputs: inputs.map((file) => ({ file, sha256: hash(fs.readFileSync(file)) })),
    summary: {
      editions: books.length,
      units: books.reduce((sum, book) => sum + book.units.length, 0),
      paragraphs: books.reduce(
        (sum, book) => sum + book.units.reduce((count, unit) => count + unit.paragraphs.length, 0),
        0,
      ),
      appliedCorrections: changes.length,
      primaryDisplays: sources.size,
      fullyVerifiedBooks: 0,
    },
    books,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const audit = buildCurrentReadingAudit();
  fs.writeFileSync(
    currentReadingAuditPath,
    await format(JSON.stringify(audit), {
      ...(await resolveConfig(currentReadingAuditPath)),
      filepath: currentReadingAuditPath,
    }),
  );
  console.log(JSON.stringify(audit.summary));
}
