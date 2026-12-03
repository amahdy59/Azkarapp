import type { LearningNode } from "./types";

type Element = Exclude<LearningNode, string>;
type Placement = { note: Element; anchor: Element; before: boolean };
const text = (node: LearningNode): string => (typeof node === "string" ? node : node.children.map(text).join(""));
const compact = (value: string) => value.replace(/\s+/gu, " ").trim();

/** Presentation only: leave immutable nodes and correction paths untouched. */
export function planReadingCallouts(nodes: LearningNode[]): Placement[] {
  const placements: Placement[] = [];
  const visit = (node: LearningNode) => {
    if (typeof node === "string") return;
    if (node.className === "panel") {
      const body = node.children.find(
        (child): child is Element => typeof child !== "string" && child.tag === "div" && child.className === "text",
      );
      const paragraphs = body?.children.filter(
        (child): child is Element => typeof child !== "string" && child.tag === "p",
      );
      if (paragraphs?.length) {
        for (const note of node.children) {
          if (
            typeof note === "string" ||
            note.tag !== "aside" ||
            note.className !== "note" ||
            !note.children.some((child) => typeof child !== "string" && child.className === "title")
          )
            continue;
          const quotes = note.children
            .filter((child): child is string => typeof child === "string")
            .flatMap((part) => compact(part).split(" […] "))
            .filter(Boolean);
          const reverse = [...paragraphs].reverse();
          const matches = quotes.map((quote) => reverse.find((paragraph) => compact(text(paragraph)).includes(quote)));
          if (!matches.length || matches.some((match) => !match)) continue;
          let anchor = reverse.find((paragraph) => matches.includes(paragraph))!;
          const content = text(anchor).trim();
          // A colon introduces the following quotation; an open quotation may
          // continue on another page. Put its count before that paragraph.
          const before =
            /[:：]$/u.test(content) || (content.match(/«/gu)?.length ?? 0) > (content.match(/»/gu)?.length ?? 0);
          const citation = paragraphs[paragraphs.indexOf(anchor) + 1];
          if (
            !before &&
            citation?.className === "meta" &&
            /^(?:أخرجه|رواه|متفق عليه)/u.test(text(citation).replace(/\p{M}/gu, "").trim())
          )
            anchor = citation;
          // Keep an already trailing callout in place and keep the reference
          // with its narration when another reading follows.
          if (!before && anchor === paragraphs[paragraphs.length - 1]) continue;
          placements.push({ note, anchor, before });
        }
      }
    }
    node.children.forEach(visit);
  };
  nodes.forEach(visit);
  return placements;
}
