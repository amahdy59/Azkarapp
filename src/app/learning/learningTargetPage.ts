import { normalizeSearchText } from "../content/searchNormalization";
import { findReadingPageIndex, learningNodeText, type LearningPagePlan } from "./readingPages";
import { normalizeLearningHeadingKey, type LearningReadingTarget } from "./readingNavigation";
import type { LearningNode } from "./types";

/** Source units can span several complete reading pages. Locate the requested
 * passage without changing their immutable identities or persisted records. */
export function learningTargetPage(plan: LearningPagePlan, unitId: string, target?: LearningReadingTarget) {
  if (!target || target.kind === "page" || target.kind === "passage") return findReadingPageIndex(plan, unitId);
  const key = target.kind === "heading" ? normalizeLearningHeadingKey(target.text) : normalizeSearchText(target.text);
  if (!key) return findReadingPageIndex(plan, unitId);
  const matches = (node: LearningNode): boolean => {
    if (typeof node === "string") return false;
    if (target.kind === "heading") {
      if (/^h[2-6]$/.test(node.tag) && normalizeLearningHeadingKey(learningNodeText(node)) === key) return true;
    } else if (normalizeSearchText(learningNodeText(node)).includes(key)) {
      return true;
    }
    return node.children.some(matches);
  };
  const index = plan.pages.findIndex((page) =>
    page.segments.some((segment) => segment.unitIds.includes(unitId) && segment.nodes.some(matches)),
  );
  return index < 0 ? findReadingPageIndex(plan, unitId) : index;
}
