import { normalizeSearchText } from "../content/searchNormalization";
import { learningHeadingTarget, type LearningReadingTarget } from "./readingNavigation";
import type { LearningPack } from "./types";

/** Printed titles may differ from body headings. Such rows open the real source
 * page rather than attempting a heading jump that cannot succeed. */
export function learningContentsEntries(pack: LearningPack) {
  const units = new Map(pack.units.map((unit) => [unit.id, unit]));
  const seen = new Set<string>();
  return pack.contents.flatMap((entry) => {
    const unit = units.get(entry.unitId);
    const key = `${entry.unitId}:${normalizeSearchText(entry.title)}`;
    if (!unit || !entry.title.trim() || seen.has(key)) return [];
    seen.add(key);
    const heading = learningHeadingTarget(pack, entry);
    const target: LearningReadingTarget = heading ? { kind: "heading", text: heading } : { kind: "page" };
    return [{ ...entry, sourcePage: unit.sourcePage, target }];
  });
}
