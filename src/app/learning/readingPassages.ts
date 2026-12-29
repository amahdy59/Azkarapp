import { learningNodeText } from "./readingPages";
import type { LearningLanguage, LearningNode } from "./types";

export interface LearningPassageActionItem {
  id: string;
  unitId: string;
  sourcePage: number;
  title: string;
  preview: string;
  copyText: string;
  shareText?: string;
  sourceReference?: string;
  suggestedCount?: number;
}

const clean = (value: string) =>
  value
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, "")
    .replace(/\s+/gu, " ")
    .trim();

function hasClass(node: LearningNode, name: string): boolean {
  if (typeof node === "string" || !node.className) return false;
  return node.className.split(/\s+/u).includes(name);
}

/**
 * Detect explicit devotional repetition stated verbatim in the reading
 * (never invented for commentary or unnumbered prose).
 */
export function extractExplicitRepeatCount(text: string): number | undefined {
  const plain = clean(text).replace(/[\u064b-\u065f\u0670]/gu, "");
  if (/\b(?:100|مائة|مئة)\s*(?:مرة|مرات|times?)\b/iu.test(plain) || /(?:مائة|مئة)\s*مرة/u.test(plain)) return 100;
  if (/\b(?:33)\s*(?:مرة|مرات|times?)\b/iu.test(plain) || /ثلاث\s*وثلاثين|ثلاثا\s*وثلاثين/u.test(plain)) return 33;
  if (/\b(?:7|سبع)\s*(?:مرة|مرات|times?)\b/iu.test(plain) || /سبع\s*مرات/u.test(plain)) return 7;
  if (/\b(?:4|أربع)\s*(?:مرة|مرات|times?)\b/iu.test(plain) || /أربع\s*مرات/u.test(plain)) return 4;
  if (/\b(?:3|ثلاث|ثلاثا)\s*(?:مرة|مرات|times?)\b/iu.test(plain) || /ثلاث\s*مرات/u.test(plain)) return 3;
  return undefined;
}

export function extractPassageMeta(
  node: Exclude<LearningNode, string>,
  context: {
    bookTitle: string;
    language: LearningLanguage;
    unitId: string;
    sourcePage: number;
    ordinal: number;
  },
): LearningPassageActionItem | null {
  const isDevotionalCard =
    hasClass(node, "panel") ||
    hasClass(node, "recitation") ||
    (node.tag === "figure" && hasClass(node, "quran")) ||
    hasClass(node, "learn-merged-passage");
  if (!isDevotionalCard) return null;

  const text = clean(learningNodeText(node));
  if (text.length < 18) return null;

  const badge = node.children.find(
    (child) => typeof child !== "string" && (hasClass(child, "metadata") || hasClass(child, "recitation-label")),
  );
  const heading = node.children.find((child) => typeof child !== "string" && /^h[2-4]$/i.test(child.tag));
  const titleFromNode = badge ? clean(learningNodeText(badge)) : heading ? clean(learningNodeText(heading)) : "";
  const pageTag = context.language === "ar" ? `ص ${context.sourcePage}` : `p. ${context.sourcePage}`;
  const title = titleFromNode || `${context.bookTitle} · ${pageTag}`;
  const preview = text.length > 96 ? `${text.slice(0, 93).trimEnd()}…` : text;
  const copyText = `${text}\n— ${context.bookTitle} (${pageTag})`;
  // Render source metadata separately in the image studio. Ordinal badges are
  // navigation labels, never the opening words of a narration.
  const references: string[] = [];
  const shareBody = (child: LearningNode): string => {
    if (typeof child === "string") return child;
    if (hasClass(child, "metadata") || hasClass(child, "number") || hasClass(child, "recitation-label")) return "";
    if (hasClass(child, "meta") || hasClass(child, "recitation-reference") || child.tag === "figcaption") {
      references.push(clean(learningNodeText(child)));
      return "";
    }
    return child.children.map(shareBody).join(/^(p|div|section|figure|blockquote)$/u.test(child.tag) ? "\n" : "");
  };
  const shareText = node.children.map(shareBody).map(clean).filter(Boolean).join("\n");
  const sourceReference = [...references.filter(Boolean), `${context.bookTitle} (${pageTag})`].join("\n");
  const suggestedCount = extractExplicitRepeatCount(text);

  return {
    id: `${context.unitId}#${context.ordinal}`,
    unitId: context.unitId,
    sourcePage: context.sourcePage,
    title,
    preview,
    copyText,
    shareText,
    sourceReference,
    ...(suggestedCount ? { suggestedCount } : {}),
  };
}
