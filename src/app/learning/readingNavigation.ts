import { normalizeSearchText } from "../content/searchNormalization";
import type { LearningNode, LearningPack } from "./types";

/** Visit-local intent, never a route, persisted record or content mutation. */
export type LearningReadingTarget =
  { kind: "heading" | "search"; text: string } | { kind: "page" } | { kind: "passage" };

export function learningPageTarget(pack: LearningPack, value: string) {
  const digits = value
    .trim()
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
  if (!/^\d+$/.test(digits)) return undefined;
  return pack.units.find((unit) => unit.sourcePage === Number(digits));
}

/** Normalize heading titles while ignoring trailing punctuation like ":" in source headings. */
export function normalizeLearningHeadingKey(value: string) {
  return normalizeSearchText(value)
    .replace(/[:：.،]+$/u, "")
    .trim();
}

export function learningHeadingTarget(pack: LearningPack, entry: LearningPack["contents"][number]) {
  const headings: string[] = [];
  const primaryHeadings: string[] = [];
  const text = (node: LearningNode): string => (typeof node === "string" ? node : node.children.map(text).join(""));
  const visit = (node: LearningNode) => {
    if (typeof node === "string") return;
    if (/^h[2-6]$/.test(node.tag)) {
      const heading = text(node);
      headings.push(heading);
      if (node.tag === "h2") primaryHeadings.push(heading);
    } else node.children.forEach(visit);
  };
  pack.units.find((unit) => unit.id === entry.unitId)?.nodes.forEach(visit);
  const targetKey = normalizeLearningHeadingKey(entry.title);
  const exact = headings.find((heading) => normalizeLearningHeadingKey(heading) === targetKey);
  if (exact) return exact;
  // Printed contents and body headings may use different wording. Only map by
  // source order when both complete sets have the same cardinality; never fuzzy
  // match religious text or guess among unrelated subheadings.
  const siblings = pack.contents.filter((candidate) => candidate.unitId === entry.unitId);
  return primaryHeadings.length === siblings.length ? primaryHeadings[siblings.indexOf(entry)] : undefined;
}

export function findLearningReadingTarget(article: HTMLElement, target: LearningReadingTarget) {
  if (target.kind === "page") return article;
  if (target.kind === "passage") return findLearningPassageStart(article);
  const key = target.kind === "heading" ? normalizeLearningHeadingKey(target.text) : normalizeSearchText(target.text);
  if (!key) return undefined;
  const headings = "h2,h3,h4,h5,h6";
  const elements = [
    ...article.querySelectorAll<HTMLElement>(
      target.kind === "heading" ? headings : `${headings},p,li,figcaption,dt,dd`,
    ),
  ];
  const matches = (element: HTMLElement) => {
    if (target.kind === "heading") {
      return normalizeLearningHeadingKey(element.textContent || "") === key;
    }
    return normalizeSearchText(element.textContent || "").includes(key);
  };
  // Prefer the most specific complete paragraph, rather than a whole list item
  // containing that paragraph. Text and Arabic shaping remain untouched.
  return elements.find(
    (element) =>
      matches(element) && !elements.some((child) => child !== element && element.contains(child) && matches(child)),
  );
}

/** Footer navigation advances to a complete numbered reading or real heading, never a PDF seam. */
export function adjacentLearningReading(region: HTMLElement, direction: -1 | 1): HTMLElement | undefined {
  const candidates = [
    ...region.querySelectorAll<HTMLElement>(
      ".learn-prose h2:not(.learn-page-boundary),.learn-prose h3,.learn-prose .learn-panel,.learn-prose .learn-recitation,.learn-prose > section",
    ),
  ].filter((element) => {
    if (/^H[23]$/u.test(element.tagName) || element.classList.contains("learn-recitation")) return true;
    return (
      Boolean(element.querySelector(".learn-number,.learn-metadata:not([hidden])")) && !element.querySelector("h2,h3")
    );
  });
  const top = region.getBoundingClientRect().top + 16;
  return direction === 1
    ? candidates.find((element) => element.getBoundingClientRect().top > top + 8)
    : candidates.reverse().find((element) => element.getBoundingClientRect().top < top - 24);
}

/** A fresh arrival must not open halfway through a numbered source reading. */
export function findLearningPassageStart(fragment: HTMLElement): HTMLElement {
  const continuedLabel = fragment.querySelector<HTMLElement>(".learn-metadata[hidden]");
  if (continuedLabel) {
    const label = continuedLabel.textContent?.trim();
    let previous = fragment.previousElementSibling as HTMLElement | null;
    let beginning = fragment;
    while (previous?.matches("[data-learning-unit]")) {
      const matching = [...previous.querySelectorAll<HTMLElement>(".learn-metadata")]
        .reverse()
        .find((node) => node.textContent?.trim() === label);
      if (!matching) break;
      beginning = matching.closest<HTMLElement>("section") || previous;
      if (!matching.hidden) break;
      previous = previous.previousElementSibling as HTMLElement | null;
    }
    return beginning;
  }
  let start = fragment;
  let current = fragment;
  while (true) {
    const first = current.querySelector<HTMLElement>(".learn-panel");
    if (!first || first.querySelector(".learn-number")) return start;
    if (
      [...current.querySelectorAll("h1,h2,h3,h4,h5,h6")].some((heading) =>
        Boolean(heading.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING),
      )
    )
      return start;
    const previous = current.previousElementSibling as HTMLElement | null;
    if (!previous?.matches("[data-learning-unit]")) return start;
    const panels = previous.querySelectorAll<HTMLElement>(".learn-panel");
    const tail = panels[panels.length - 1];
    // A printed citation closes a reading. Never join independently sourced items.
    if (!tail || tail.querySelector(".learn-meta") || !tail.querySelector(".learn-text")) return start;
    start = tail;
    if (tail.querySelector(".learn-number")) return start;
    current = previous;
  }
}

/** Structural continuation hints only: never combine or rewrite reviewed nodes. */
export function learningNumberedContinuations(pack: LearningPack): ReadonlySet<string> {
  const result = new Set<string>();
  if (pack.language === "en") {
    const repeated = learningRepeatedItemLabels(pack);
    const hasRepeated = (node: LearningNode): boolean =>
      repeated.has(node) || (typeof node !== "string" && node.children.some(hasRepeated));
    pack.units.forEach((unit) => {
      if (unit.nodes.some(hasRepeated)) result.add(unit.id);
    });
    return result;
  }
  type Element = Exclude<LearningNode, string>;
  const contains = (node: LearningNode, match: (element: Element) => boolean): boolean =>
    typeof node !== "string" && (match(node) || node.children.some((child) => contains(child, match)));
  let openNumberedReading = false;
  for (const unit of pack.units) {
    const blocks: Element[] = [];
    const visit = (node: LearningNode) => {
      if (typeof node === "string") return;
      if (node.className === "panel" || /^h[1-6]$/.test(node.tag)) blocks.push(node);
      else node.children.forEach(visit);
    };
    unit.nodes.forEach(visit);
    const first = blocks[0];
    const continuation: boolean = Boolean(
      openNumberedReading &&
      first?.className === "panel" &&
      !contains(first, (element) => element.className === "number" || /^h[1-6]$/.test(element.tag)),
    );
    if (continuation) result.add(unit.id);
    const tail = blocks.at(-1);
    openNumberedReading = Boolean(
      tail?.className === "panel" &&
      !contains(tail, (element) => element.className === "meta") &&
      (contains(tail, (element) => element.className === "number") || (continuation && blocks.length === 1)),
    );
  }
  return result;
}

/** The English source exporter repeats an item's metadata on continuation pages.
 * Keep its original nodes but display its number only at the beginning of the full reading.
 */
export function learningRepeatedItemLabels(pack: LearningPack): ReadonlySet<LearningNode> {
  const repeated = new Set<LearningNode>();
  if (pack.language !== "en") return repeated;
  const text = (node: LearningNode): string => (typeof node === "string" ? node : node.children.map(text).join(""));
  let previousLabel: string | undefined;
  for (const unit of pack.units) {
    let firstLabel = true;
    const visit = (node: LearningNode) => {
      if (typeof node === "string") return;
      if (/^h[1-6]$/.test(node.tag)) previousLabel = undefined;
      if (node.className === "metadata" && /^Item \d+$/u.test(text(node).trim())) {
        const label = text(node).trim();
        if (firstLabel && label === previousLabel) repeated.add(node);
        previousLabel = label;
        firstLabel = false;
      } else node.children.forEach(visit);
    };
    unit.nodes.forEach(visit);
  }
  return repeated;
}
