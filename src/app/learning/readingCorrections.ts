import type { LearningEditorialData } from "./editorialData";
import type { LearningNode, LearningPack, LearningResource } from "./types";

const nodeText = (node: LearningNode): string =>
  typeof node === "string" ? node : node.children.map(nodeText).join("");

type RuntimeCorrection = [
  unitId: string,
  nodePath: number[],
  before: string,
  after: string | [prefix: number, suffix: number, insertion: string] | null,
  sourceNoteIndex: number,
];

/** Apply owner-authorized sourced readings without mutating source files or saved edition bytes. */
export function applyLearningReadingCorrections(
  pack: LearningPack,
  resource: Pick<LearningResource, "id" | "language" | "pack">,
  editorial: LearningEditorialData | null,
): LearningPack {
  if (resource.language !== "ar" || pack.previousEdition || !editorial) return pack;
  const { corrections: data, notes } = editorial;
  const corrections = data.resources as [resourceId: string, packSha256: string, edits: RuntimeCorrection[]][];
  const selected = corrections
    .filter(([resourceId, packSha256]) => resourceId === resource.id && packSha256 === resource.pack.sha256)
    .flatMap(([, , edits]) =>
      edits.map(([unitId, nodePath, before, after, sourceNoteIndex]) => {
        return {
          unitId,
          nodePath,
          before,
          after: Array.isArray(after)
            ? before.slice(0, after[0]) + after[2] + before.slice(before.length - after[1])
            : (after ?? notes[sourceNoteIndex]?.reading),
        };
      }),
    );
  if (!selected.length) return pack;
  // Validate the complete selection first: a continuation must never be only partly corrected.
  for (const edit of selected) {
    if (typeof edit.after !== "string") return pack;
    const unit = pack.units.find((candidate) => candidate.id === edit.unitId);
    if (!unit) return pack;
    let target: LearningNode = { tag: "div", children: unit.nodes };
    for (const index of edit.nodePath) {
      if (typeof target === "string" || target.children[index] === undefined) return pack;
      target = target.children[index];
    }
    if (nodeText(target) !== edit.before) return pack;
  }
  const units = pack.units.map((unit) => {
    const edits = selected.filter((change) => change.unitId === unit.id);
    if (!edits.length) return unit;
    const nodes = structuredClone(unit.nodes);
    for (const edit of edits) {
      if (typeof edit.after !== "string") return unit;
      let parent: LearningNode = { tag: "div", children: nodes };
      for (const index of edit.nodePath.slice(0, -1)) {
        if (typeof parent === "string") return unit;
        const child: LearningNode | undefined = parent.children[index];
        if (child === undefined) return unit;
        parent = child;
      }
      if (typeof parent === "string") return unit;
      const index = edit.nodePath.at(-1)!;
      const target = parent.children[index];
      if (target === undefined) return unit;
      parent.children[index] = typeof target === "string" ? edit.after : { ...target, children: [edit.after] };
    }
    return { ...unit, nodes, text: nodes.map(nodeText).join(" ").replace(/\s+/g, " ").trim() };
  });
  return { ...pack, units };
}
