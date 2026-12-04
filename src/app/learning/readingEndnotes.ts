import type { LearningNode, LearningPack } from "./types";

export interface LearningEndnote {
  number: number;
  unitId: string;
  sourcePage: number;
  node: Exclude<LearningNode, string>;
}

/** In complete English source editions, aside.note is the exporter's editorial annotation contract.
 * Cover review notices and practical notes in the distinct abridgement remain in place.
 * This projection retains every original node; no wording or source assessment is inferred.
 */
export function planLearningEndnotes(pack: LearningPack) {
  const notes: LearningEndnote[] = [];
  const omitted = new Set<LearningNode>();
  const after = new Map<LearningNode, LearningEndnote[]>();
  if (pack.language !== "en" || pack.resourceId === "dalil-al-mutamir") return { notes, omitted, after };
  for (const unit of pack.units) {
    if (unit.sourcePage === 1) continue;
    const visit = (group: LearningNode[]) => {
      let anchor: LearningNode | undefined;
      for (const node of group) {
        if (typeof node === "string") continue;
        if (node.tag === "aside" && node.className === "note" && anchor) {
          const note = { number: notes.length + 1, unitId: unit.id, sourcePage: unit.sourcePage, node };
          notes.push(note);
          omitted.add(node);
          after.set(anchor, [...(after.get(anchor) || []), note]);
        } else {
          visit(node.children);
          anchor = node;
        }
      }
    };
    visit(unit.nodes);
  }
  return { notes, omitted, after };
}

/** Trailing bibliographic brackets get smaller type without changing a character. */
export function splitInlineReference(text: string) {
  const match =
    /\s*(\[(?:Sahih |Ṣaḥīḥ |Qur[’']?an |Quran |Sunan |Musnad |Jami |Al-|al-|Abu |An-|at-|Ibn |Bukhari[ ;]|Muslim[ ;]|Tirmidhi |an-Nasai |Ahmad )[^\]\n]+\])\s*$/u.exec(
      text,
    );
  return match ? { text: text.slice(0, match.index), reference: text.slice(match.index) } : { text };
}
