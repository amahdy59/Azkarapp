import { normalizeSearchText } from "../content/searchNormalization";
import type { LearningNode, LearningPack } from "./types";

/** Visit-local intent, never a route, persisted record or content mutation. */
export type LearningReadingTarget = { kind: "heading" | "search"; text: string } | { kind: "page" };

export function learningPageTarget(pack: LearningPack, value: string) {
  const digits = value
    .trim()
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
  if (!/^\d+$/.test(digits)) return undefined;
  return pack.units.find((unit) => unit.sourcePage === Number(digits));
}

export function learningHeadingTarget(pack: LearningPack, entry: LearningPack["contents"][number]) {
  const headings: string[] = [];
  const text = (node: LearningNode): string => (typeof node === "string" ? node : node.children.map(text).join(""));
  const visit = (node: LearningNode) => {
    if (typeof node === "string") return;
    if (node.tag === "h2") headings.push(text(node));
    else node.children.forEach(visit);
  };
  pack.units.find((unit) => unit.id === entry.unitId)?.nodes.forEach(visit);
  const exact = headings.find((heading) => normalizeSearchText(heading) === normalizeSearchText(entry.title));
  if (exact) return exact;
  // Printed contents and body headings may use different wording. Only map by
  // source order when both complete sets have the same cardinality; never fuzzy
  // match religious text or guess among unrelated subheadings.
  const siblings = pack.contents.filter((candidate) => candidate.unitId === entry.unitId);
  return headings.length === siblings.length ? headings[siblings.indexOf(entry)] : undefined;
}

export function findLearningReadingTarget(article: HTMLElement, target: LearningReadingTarget) {
  if (target.kind === "page") return article;
  const key = normalizeSearchText(target.text);
  if (!key) return undefined;
  const headings = "h2,h3,h4,h5,h6";
  const elements = [
    ...article.querySelectorAll<HTMLElement>(
      target.kind === "heading" ? headings : `${headings},p,li,figcaption,dt,dd`,
    ),
  ];
  const matches = (element: HTMLElement) => {
    const value = normalizeSearchText(element.textContent || "");
    return target.kind === "heading" ? value === key : value.includes(key);
  };
  // Prefer the most specific complete paragraph, rather than a whole list item
  // containing that paragraph. Text and Arabic shaping remain untouched.
  return elements.find(
    (element) =>
      matches(element) && !elements.some((child) => child !== element && element.contains(child) && matches(child)),
  );
}
