import { reviewedPanelGroups, reviewedUnitBoundary } from "./readingBoundaryBindings";
import type { LearningEndnote } from "./readingEndnotes";
import type { LearningNode, LearningPack, LearningUnit } from "./types";

export const learningNodeText = (node: LearningNode): string =>
  typeof node === "string" ? node : node.children.map(learningNodeText).join("");

export type LearningReadingMode = "paged" | "continuous";

export interface LearningPageSegment {
  originUnitId: string;
  sourcePage: number;
  unitIds: string[];
  nodes: LearningNode[];
}

export interface LearningReadingPage {
  id: string;
  unitId: string;
  unitIds: string[];
  sourcePage: number;
  endSourcePage: number;
  title: string;
  /** Existing source-derived context used by reader semantics and audit tooling. */
  contextTitle?: string;
  contextKind?: "heading" | "unit-title" | "source-page";
  isCover: boolean;
  isContents: boolean;
  segments: LearningPageSegment[];
}

export interface LearningPagePlan {
  pages: LearningReadingPage[];
  pageIndexByUnitId: Map<string, number>;
  endnotes?: {
    notes: LearningEndnote[];
    omitted: Set<LearningNode>;
    after: Map<LearningNode, LearningEndnote[]>;
  };
}

type ElementNode = Exclude<LearningNode, string>;

interface RawBlock {
  originUnitId: string;
  unitIds: string[];
  sourcePage: number;
  unitTitle: string;
  node: LearningNode;
  continuesFrom?: string | null;
  startsGroup?: boolean;
  reviewedBoundary?: boolean;
  contextTitle?: string;
}

const clean = (value: string) =>
  value
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, "")
    .replace(/\s+/gu, " ")
    .trim();

function countChar(str: string, ch: string) {
  let count = 0;
  for (let i = 0; i < str.length; i += 1) {
    if (str[i] === ch) count += 1;
  }
  return count;
}

export function hasOpenDelimiters(text: string): boolean {
  const normalized = clean(text);
  if (countChar(normalized, "﴿") > countChar(normalized, "﴾")) return true;
  if (countChar(normalized, "(") > countChar(normalized, ")")) return true;
  if (countChar(normalized, "\u201c") > countChar(normalized, "\u201d")) return true;
  const endedPeriod = /[.!?؟]$/u.test(normalized.replace(/[\s*\d٠-٩]+$/u, ""));
  return !endedPeriod && countChar(normalized, "«") > countChar(normalized, "»");
}

export function endsSentenceCleanly(text: string): boolean {
  const normalized = clean(text).replace(/[\s*\d٠-٩]+$/u, "");
  if (!normalized) return true;
  return /[.!?؟»﴾)\]"”\u201d]$/u.test(normalized);
}

function isHeading(node: LearningNode): boolean {
  return typeof node !== "string" && /^h[1-6]$/i.test(node.tag);
}

function hasClass(node: LearningNode, className: string): boolean {
  if (typeof node === "string" || !node.className) return false;
  return node.className.split(/\s+/u).includes(className);
}

function isMetadataOrAside(node: LearningNode): boolean {
  return (
    typeof node !== "string" &&
    (node.tag === "aside" || hasClass(node, "note") || hasClass(node, "meta") || hasClass(node, "metadata"))
  );
}

function isContentsList(node: LearningNode): boolean {
  if (typeof node === "string") return false;
  if (hasClass(node, "steps")) return false;
  if (node.tag === "ul" || node.tag === "ol") {
    let linkItems = 0;
    for (const child of node.children) {
      if (
        typeof child !== "string" &&
        child.tag === "li" &&
        child.children.some((c) => typeof c !== "string" && c.tag === "a" && c.target?.startsWith("p-"))
      ) {
        linkItems += 1;
      }
    }
    return linkItems >= 3;
  }
  return false;
}

function containsContentsLinks(node: LearningNode): boolean {
  if (typeof node === "string") return false;
  if (
    node.tag === "nav" ||
    hasClass(node, "source-contents") ||
    hasClass(node, "contents-list") ||
    isContentsList(node)
  ) {
    return true;
  }
  return node.children.some(
    (child) =>
      typeof child !== "string" &&
      (child.tag === "nav" ||
        hasClass(child, "source-contents") ||
        hasClass(child, "contents-list") ||
        isContentsList(child)),
  );
}

function isProseContinuationNode(node: LearningNode): boolean {
  const txt = clean(learningNodeText(node));
  if (!txt) return false;
  if (/^[,.;:)\]\u201d»﴾a-z]/u.test(txt)) return true;
  if (hasClass(node, "recitation")) {
    const text = clean(learningNodeText(node));
    return text.includes("تتمة من الصفحة السابقة");
  }
  return false;
}

function hasNewItemBadge(node: LearningNode): boolean {
  if (typeof node === "string") return false;
  if (
    hasClass(node, "metadata") &&
    /^(?:\d+|[\u0660-\u0669]+|Item\s+\d+)(?:$|\s)/u.test(clean(learningNodeText(node)))
  ) {
    return true;
  }
  return node.children.some(hasNewItemBadge);
}

function startsFreshPassage(node: LearningNode, endsOmittedNotes?: Set<LearningNode>): boolean {
  if (typeof node === "string") return false;
  if (endsOmittedNotes?.has(node)) return false;
  if (isHeading(node)) return true;
  if (node.tag === "section" && node.children.some((child) => typeof child !== "string" && isHeading(child)))
    return true;
  if (hasNewItemBadge(node)) return true;
  if (containsContentsLinks(node)) return true;
  if (hasClass(node, "diagram") || node.tag === "figure") return true;
  const txt = clean(learningNodeText(node));
  if (/^Item\s+\d+\b/u.test(txt)) return true;
  return false;
}

/**
 * Compute trailing primary reading text inside a block (ignoring attached
 * editorial aside notes and endnotes) so open-sentence detection stays accurate.
 */
function primaryProseText(node: LearningNode, omitted?: Set<LearningNode>): string {
  if (typeof node === "string") return node;
  if (omitted?.has(node)) return "";
  if (node.tag === "aside" && hasClass(node, "note")) return "";
  if (hasClass(node, "metadata") || hasClass(node, "meta")) return "";
  return node.children.map((child) => primaryProseText(child, omitted)).join(" ");
}

function allVisibleText(node: LearningNode, omitted?: Set<LearningNode>): string {
  if (typeof node === "string") return node;
  if (omitted?.has(node)) return "";
  if (node.tag === "aside" && hasClass(node, "note")) return "";
  return node.children.map((child) => allVisibleText(child, omitted)).join(" ");
}

function splitDenseTextPanelIfSafe(panel: ElementNode, omitted?: Set<LearningNode>): LearningNode[] {
  // Never split panels containing editorial callout <aside> nodes, whose anchors rely on sibling proximity.
  if (panel.children.some((child) => typeof child !== "string" && child.tag === "aside")) {
    return [panel];
  }
  const textChild = panel.children.find(
    (child): child is ElementNode => typeof child !== "string" && child.tag === "div" && hasClass(child, "text"),
  );
  if (!textChild || hasNewItemBadge(panel)) return [panel];
  const groups: LearningNode[][] = [];
  for (const child of textChild.children) {
    if (typeof child === "string" && !child.trim()) continue;
    const raw = clean(learningNodeText(child))
      .normalize("NFC")
      .replace(/[\u064b-\u065f\u0670ـ]/gu, "");
    const startsNarrator =
      typeof child !== "string" &&
      (isHeading(child) ||
        (hasClass(child, "meta") && /^(?:عن |وعن |فالوِ?رد|فالأمر|ويقترح)/u.test(raw)) ||
        (child.tag === "p" && /^(?:عن |وعن )/u.test(raw)));
    const prevGroup = groups.at(-1);
    const prevClosed =
      !prevGroup ||
      (() => {
        const combined = clean(prevGroup.map((n) => allVisibleText(n, omitted)).join(" "));
        if (hasOpenDelimiters(combined)) return false;
        const prose = prevGroup.filter((n) => !isMetadataOrAside(n));
        if (!prose.length) return true;
        return endsSentenceCleanly(clean(prose.map((n) => allVisibleText(n, omitted)).join(" ")));
      })();
    if (!groups.length || (startsNarrator && prevClosed)) groups.push([]);
    groups.at(-1)!.push(child);
  }
  if (groups.length <= 1) return [panel];
  return groups.map((group, idx) => ({
    ...panel,
    children: panel.children
      .map((child) =>
        child === textChild ? { ...textChild, children: group } : idx === 0 || omitted?.has(child) ? child : [],
      )
      .flat(),
  }));
}

function unwrapUnitBlocks(unit: LearningUnit, omitted?: Set<LearningNode>, pack?: LearningPack): RawBlock[] {
  const blocks: RawBlock[] = [];
  const pushNode = (node: LearningNode) => {
    if (typeof node === "string") {
      if (!node.trim()) return;
      blocks.push({
        originUnitId: unit.id,
        unitIds: [unit.id],
        sourcePage: unit.sourcePage,
        unitTitle: unit.title,
        node,
      });
      return;
    }
    if (omitted?.has(node)) return;
    if (node.tag === "div" && !node.className) {
      node.children.forEach(pushNode);
      return;
    }
    if (hasClass(node, "panel") && !hasNewItemBadge(node)) {
      const reviewed = pack ? reviewedPanelGroups(pack, unit.id, node) : undefined;
      for (const piece of reviewed ??
        splitDenseTextPanelIfSafe(node, omitted).map((node) => ({
          node,
          continuesFrom: undefined,
          startsGroup: false,
        }))) {
        blocks.push({
          originUnitId: unit.id,
          unitIds: [unit.id],
          sourcePage: unit.sourcePage,
          unitTitle: unit.title,
          node: piece.node,
          continuesFrom: piece.continuesFrom,
          startsGroup: piece.startsGroup,
          reviewedBoundary: Boolean(reviewed),
        });
      }
      return;
    }
    blocks.push({
      originUnitId: unit.id,
      unitIds: [unit.id],
      sourcePage: unit.sourcePage,
      unitTitle: unit.title,
      node,
    });
  };
  unit.nodes.forEach(pushNode);
  if (!blocks.length) {
    blocks.push({
      originUnitId: unit.id,
      unitIds: [unit.id],
      sourcePage: unit.sourcePage,
      unitTitle: unit.title,
      node: { tag: "div", children: [] },
    });
  }
  return blocks;
}

function mergeTwoBlocks(prev: RawBlock, next: RawBlock, afterMap?: Map<LearningNode, LearningEndnote[]>): RawBlock {
  const mergedUnitIds = Array.from(new Set([...prev.unitIds, ...next.unitIds]));
  const transferNotes = (from: LearningNode, to: LearningNode) => {
    if (!afterMap || from === to) return;
    const notes = afterMap.get(from);
    if (notes?.length) {
      const existing = afterMap.get(to) || [];
      const merged = [...existing];
      for (const note of notes) if (!merged.includes(note)) merged.push(note);
      afterMap.set(to, merged);
    }
  };

  // Unwrap single-child <section> if needed for English editions
  const a = prev.node;
  const b = next.node;
  if (typeof a === "string" || typeof b === "string") {
    return {
      ...prev,
      unitIds: mergedUnitIds,
      node: { tag: "div", className: "passage-merged", children: [a, " ", b] },
    };
  }

  // Case 1: two panels (Mukhtar / Wird)
  if (hasClass(a, "panel") && hasClass(b, "panel")) {
    const aText = a.children.find((c): c is ElementNode => typeof c !== "string" && hasClass(c, "text"));
    const bText = b.children.find((c): c is ElementNode => typeof c !== "string" && hasClass(c, "text"));
    if (aText && bText) {
      const aKids = [...aText.children];
      const bKids = [...bText.children];
      const lastA = aKids.at(-1);
      const firstB = bKids[0];
      if (
        lastA &&
        firstB &&
        typeof lastA !== "string" &&
        typeof firstB !== "string" &&
        lastA.tag === "p" &&
        firstB.tag === "p" &&
        !hasClass(firstB, "meta") &&
        !endsSentenceCleanly(clean(learningNodeText(lastA)))
      ) {
        const inlineCont: LearningNode = hasClass(firstB, "quote")
          ? { tag: "span", className: firstB.className, children: firstB.children }
          : { tag: "span", children: firstB.children };
        const joinedP: ElementNode = { ...lastA, children: [...lastA.children, " ", inlineCont] };
        transferNotes(lastA, joinedP);
        transferNotes(firstB, joinedP);
        aKids[aKids.length - 1] = joinedP;
        bKids.shift();
      }
      const mergedPanel: ElementNode = {
        ...a,
        children: [
          ...a.children.filter((c) => c !== aText),
          { ...aText, children: [...aKids, ...bKids] },
          ...b.children.filter((c) => c !== bText && !(typeof c !== "string" && hasClass(c, "metadata"))),
        ],
      };
      transferNotes(a, mergedPanel);
      transferNotes(b, mergedPanel);
      return { ...prev, unitIds: mergedUnitIds, node: mergedPanel };
    }
    const aFlatChildren = [...a.children];
    const bFlatChildren = b.children.filter(
      (c) => !(typeof c !== "string" && hasClass(c, "metadata") && !clean(learningNodeText(c))),
    );
    const tailA = aFlatChildren.at(-1);
    const headB = bFlatChildren[0];
    if (
      tailA &&
      headB &&
      typeof tailA !== "string" &&
      typeof headB !== "string" &&
      tailA.tag === "p" &&
      headB.tag === "p" &&
      !hasClass(headB, "meta") &&
      !endsSentenceCleanly(clean(learningNodeText(tailA)))
    ) {
      const joined: ElementNode = {
        ...tailA,
        children: [
          ...tailA.children,
          " ",
          hasClass(headB, "quote")
            ? { tag: "span", className: headB.className, children: headB.children }
            : { tag: "span", children: headB.children },
        ],
      };
      transferNotes(tailA, joined);
      transferNotes(headB, joined);
      aFlatChildren[aFlatChildren.length - 1] = joined;
      bFlatChildren.shift();
    }
    const mergedPanel: ElementNode = { ...a, children: [...aFlatChildren, ...bFlatChildren] };
    transferNotes(a, mergedPanel);
    transferNotes(b, mergedPanel);
    return { ...prev, unitIds: mergedUnitIds, node: mergedPanel };
  }

  // Case 2: two .recitation blocks (Full Umrah reported supplication / Quran continuation)
  if (hasClass(a, "recitation") && hasClass(b, "recitation")) {
    const aChildren = [...a.children];
    const bChildren = b.children.filter((c) => !(typeof c !== "string" && hasClass(c, "recitation-label")));
    const lastAIdx = aChildren.findLastIndex(
      (c) =>
        typeof c !== "string" &&
        c.tag === "p" &&
        !hasClass(c, "recitation-label") &&
        !hasClass(c, "recitation-reference"),
    );
    const firstBIdx = bChildren.findIndex(
      (c) => typeof c !== "string" && c.tag === "p" && !hasClass(c, "recitation-reference"),
    );
    if (lastAIdx >= 0 && firstBIdx >= 0) {
      const pA = aChildren[lastAIdx] as ElementNode;
      const pB = bChildren[firstBIdx] as ElementNode;
      const joinedP: ElementNode = { ...pA, children: [...pA.children, " ", ...pB.children] };
      transferNotes(pA, joinedP);
      transferNotes(pB, joinedP);
      aChildren[lastAIdx] = joinedP;
      bChildren.splice(firstBIdx, 1);
    }
    const mergedRec: ElementNode = { ...a, children: [...aChildren, ...bChildren] };
    transferNotes(a, mergedRec);
    transferNotes(b, mergedRec);
    return { ...prev, unitIds: mergedUnitIds, node: mergedRec };
  }

  // Case 3: consecutive paragraphs / sections
  const firstChildA = a.children[0];
  const firstChildB = b.children[0];
  const tailTarget: ElementNode =
    a.tag === "section" && a.children.length === 1 && firstChildA && typeof firstChildA !== "string" ? firstChildA : a;
  const headSource: ElementNode =
    b.tag === "section" && b.children.length === 1 && firstChildB && typeof firstChildB !== "string" ? firstChildB : b;
  if (tailTarget.tag === "p" && headSource.tag === "p" && !endsSentenceCleanly(clean(learningNodeText(tailTarget)))) {
    const joined: ElementNode = { ...tailTarget, children: [...tailTarget.children, " ", ...headSource.children] };
    transferNotes(tailTarget, joined);
    transferNotes(headSource, joined);
    transferNotes(a, joined);
    transferNotes(b, joined);
    return { ...prev, unitIds: mergedUnitIds, node: joined };
  }

  // Fallback wrapper uniting the split halves atomically on one card/group.
  return {
    ...prev,
    unitIds: mergedUnitIds,
    node: { tag: "div", className: "learn-merged-passage", children: [a, b] },
  };
}

const TARGET_PAGE_CHARS = 2400;

/**
 * Build logical reading pages from an immutable or reading-corrected pack so no
 * sentence, hadith, dua, or Qur'anic verse splits across pages while keeping
 * unitId / sourcePage links intact.
 */
export function planLearningPages(
  pack: LearningPack,
  endnotes?: {
    notes: LearningEndnote[];
    omitted: Set<LearningNode>;
    after: Map<LearningNode, LearningEndnote[]>;
  },
): LearningPagePlan {
  const clonedAfter = endnotes ? new Map(endnotes.after) : undefined;
  const omitted = endnotes?.omitted;

  const rawBlocks: RawBlock[] = [];
  for (const unit of pack.units) {
    const unitBlocks = unwrapUnitBlocks(unit, omitted, pack);
    const boundary = reviewedUnitBoundary(pack, unit.id);
    if (boundary)
      unitBlocks.forEach((block, index) => {
        block.reviewedBoundary = true;
        if (index === 0) block.continuesFrom = boundary.continuesFrom;
        if (boundary.cuts.includes(index)) block.startsGroup = true;
      });
    rawBlocks.push(...unitBlocks);
  }

  let currentContext: string | undefined;
  const openingHeading = (node: LearningNode): string | undefined => {
    if (typeof node === "string") return undefined;
    if (isHeading(node)) return clean(learningNodeText(node));
    const first = node.children.find((child) => typeof child !== "string" || child.trim());
    return first ? openingHeading(first) : undefined;
  };
  for (const block of rawBlocks) {
    currentContext = openingHeading(block.node) || currentContext;
    block.contextTitle = currentContext;
  }

  // Merge split blocks across source-page seams (never across cover p-1 or TOC pages).
  const completeBlocks: RawBlock[] = [];
  for (const block of rawBlocks) {
    const prev = completeBlocks.at(-1);
    if (!prev || prev.originUnitId === block.originUnitId) {
      completeBlocks.push(block);
      continue;
    }
    const prevIsSpecial = prev.sourcePage === 1 || containsContentsLinks(prev.node);
    const currIsSpecial = block.sourcePage === 1 || containsContentsLinks(block.node);
    if (prevIsSpecial || currIsSpecial) {
      completeBlocks.push(block);
      continue;
    }
    const prevText = clean(primaryProseText(prev.node, omitted));
    const prevAllText = clean(allVisibleText(prev.node, omitted));
    const currStartsFresh = startsFreshPassage(block.node, omitted);
    const open = hasOpenDelimiters(prevAllText);
    const incomplete = Boolean(prevText) && !endsSentenceCleanly(prevText);
    const explicitCont = isProseContinuationNode(block.node);
    const unbadgedPanelContinuation =
      typeof prev.node !== "string" &&
      typeof block.node !== "string" &&
      hasClass(prev.node, "panel") &&
      hasClass(block.node, "panel") &&
      !hasNewItemBadge(block.node) &&
      (open || incomplete);

    if (
      (block.reviewedBoundary && prev.reviewedBoundary && block.continuesFrom === prev.originUnitId) ||
      open ||
      explicitCont ||
      unbadgedPanelContinuation ||
      (!currStartsFresh && incomplete)
    ) {
      completeBlocks[completeBlocks.length - 1] = mergeTwoBlocks(prev, block, clonedAfter);
    } else {
      completeBlocks.push(block);
    }
  }

  // Group complete, unsplit blocks into readable LearningReadingPages.
  const pages: LearningReadingPage[] = [];
  let bucket: RawBlock[] = [];
  let bucketChars = 0;

  const flushBucket = () => {
    if (!bucket.length) return;
    const segments: LearningPageSegment[] = [];
    for (const item of bucket) {
      const lastSeg = segments.at(-1);
      if (lastSeg && lastSeg.originUnitId === item.originUnitId) {
        lastSeg.nodes.push(item.node);
        for (const uid of item.unitIds) if (!lastSeg.unitIds.includes(uid)) lastSeg.unitIds.push(uid);
      } else {
        segments.push({
          originUnitId: item.originUnitId,
          sourcePage: item.sourcePage,
          unitIds: [...item.unitIds],
          nodes: [item.node],
        });
      }
    }
    const allUnitIds = Array.from(new Set(segments.flatMap((seg) => seg.unitIds)));
    const unitNumbers = allUnitIds.map((id) => Number(id.slice(2))).filter((n) => Number.isFinite(n));
    const sourcePage = unitNumbers.length ? Math.min(...unitNumbers) : segments[0]!.sourcePage;
    const endSourcePage = unitNumbers.length ? Math.max(...unitNumbers) : sourcePage;
    const headingNode = bucket.map((item) => item.node).find(isHeading);
    const firstNonOriginalTitle = bucket.find((item) => !item.unitTitle.startsWith("Original page"))?.unitTitle;
    const firstUnitIndex = pack.units.findIndex((unit) => unit.id === bucket[0]!.originUnitId);
    let chapterTitle: string | undefined;
    for (const unit of pack.units.slice(0, firstUnitIndex + 1)) {
      const entry = pack.contents.find((entry) => entry.unitId === unit.id && entry.title.trim());
      if (entry) chapterTitle = entry.title;
    }
    const firstBlockHasHeading = (node: LearningNode): boolean =>
      typeof node !== "string" && (isHeading(node) || node.children.some(firstBlockHasHeading));
    const contextTitle = bucket[0]!.contextTitle || chapterTitle || firstNonOriginalTitle;
    const contextKind = firstBlockHasHeading(bucket[0]!.node) ? "heading" : contextTitle ? "unit-title" : "source-page";
    const title =
      (headingNode ? clean(learningNodeText(headingNode)) : undefined) || firstNonOriginalTitle || bucket[0]!.unitTitle;

    const baseId = segments[0]!.originUnitId;
    const usedCount = pages.filter((p) => p.id === baseId || p.id.startsWith(`${baseId}:`)).length;
    pages.push({
      id: usedCount ? `${baseId}:${usedCount + 1}` : baseId,
      unitId: segments[0]!.originUnitId,
      unitIds: allUnitIds,
      sourcePage,
      endSourcePage,
      title,
      contextTitle: contextTitle || title,
      contextKind,
      isCover: sourcePage === 1 && pages.length === 0,
      isContents: bucket.some((b) => containsContentsLinks(b.node)),
      segments,
    });
    bucket = [];
    bucketChars = 0;
  };

  const unitRemainingChars = new Map<string, number>();
  for (const block of completeBlocks) {
    unitRemainingChars.set(
      block.originUnitId,
      (unitRemainingChars.get(block.originUnitId) ?? 0) + clean(learningNodeText(block.node)).length,
    );
  }

  for (const block of completeBlocks) {
    const blockChars = clean(learningNodeText(block.node)).length;
    unitRemainingChars.set(
      block.originUnitId,
      Math.max(0, (unitRemainingChars.get(block.originUnitId) ?? blockChars) - blockChars),
    );
    const remainingOfUnit = unitRemainingChars.get(block.originUnitId) ?? 0;
    const isCoverBlock = block.sourcePage === 1;
    const isTocBlock = containsContentsLinks(block.node);

    if (isCoverBlock) {
      if (bucket.some((b) => b.sourcePage !== 1)) flushBucket();
      bucket.push(block);
      bucketChars += blockChars;
      continue;
    }

    if (bucket.some((b) => b.sourcePage === 1)) {
      flushBucket();
    }

    const bucketHasNonHeading = bucket.some((b) => !isHeading(b.node));
    const blockIsHeading =
      isHeading(block.node) ||
      (typeof block.node !== "string" &&
        block.node.tag === "section" &&
        block.node.children.some((child) => typeof child !== "string" && isHeading(child)));
    const prevBlock = bucket[bucket.length - 1];
    const sameOrigin = prevBlock !== undefined && prevBlock.originUnitId === block.originUnitId;

    if (isTocBlock) {
      if (
        bucket.length &&
        !sameOrigin &&
        (!bucket.some((b) => containsContentsLinks(b.node)) ||
          (prevBlock && prevBlock.originUnitId !== block.originUnitId))
      ) {
        flushBucket();
      }
      bucket.push(block);
      bucketChars += blockChars;
      continue;
    }

    if (!sameOrigin && bucket.some((b) => containsContentsLinks(b.node))) {
      flushBucket();
    }

    const continuedFromPrev = prevBlock !== undefined && prevBlock.unitIds.includes(block.originUnitId);
    const sourceUnitChange =
      bucketHasNonHeading &&
      prevBlock !== undefined &&
      !sameOrigin &&
      (!continuedFromPrev || blockIsHeading || hasNewItemBadge(block.node));
    const headingBreak = blockIsHeading && bucketHasNonHeading && bucketChars >= 1650;
    const sizeLimit = continuedFromPrev ? 3600 : TARGET_PAGE_CHARS;
    const neededChars = !sameOrigin && !continuedFromPrev ? blockChars + remainingOfUnit : blockChars;
    const sizeBreak =
      !sameOrigin && !blockIsHeading && bucketHasNonHeading && bucketChars > 0 && bucketChars + neededChars > sizeLimit;

    if ((block.startsGroup && bucketHasNonHeading) || sourceUnitChange || headingBreak || sizeBreak) {
      flushBucket();
    }

    bucket.push(block);
    bucketChars += blockChars;
  }
  flushBucket();

  const pageIndexByUnitId = new Map<string, number>();
  pages.forEach((page, index) => {
    const startsWithUnitHeading = page.segments.some(
      (s) => s.originUnitId === page.unitId && s.nodes.some((n) => isHeading(n)),
    );
    if ((startsWithUnitHeading || page.isCover || page.isContents) && !pageIndexByUnitId.has(page.unitId)) {
      pageIndexByUnitId.set(page.unitId, index);
    }
  });
  pages.forEach((page, index) => {
    for (const uid of page.unitIds) {
      if (!pageIndexByUnitId.has(uid)) pageIndexByUnitId.set(uid, index);
    }
  });
  pages.forEach((page, index) => {
    if (!pageIndexByUnitId.has(page.unitId)) pageIndexByUnitId.set(page.unitId, index);
  });
  // Ensure every unit in pack.units resolves deterministically to its nearest page.
  for (let i = 0; i < pack.units.length; i += 1) {
    const unit = pack.units[i]!;
    if (pageIndexByUnitId.has(unit.id)) continue;
    let fallbackIndex = 0;
    for (let j = i - 1; j >= 0; j -= 1) {
      const idx = pageIndexByUnitId.get(pack.units[j]!.id);
      if (idx !== undefined) {
        fallbackIndex = idx;
        break;
      }
    }
    pageIndexByUnitId.set(unit.id, fallbackIndex);
  }

  return {
    pages,
    pageIndexByUnitId,
    ...(endnotes && clonedAfter
      ? { endnotes: { notes: endnotes.notes, omitted: endnotes.omitted, after: clonedAfter } }
      : {}),
  };
}

export function findReadingPageIndex(plan: LearningPagePlan, unitId: string | undefined): number {
  if (!plan.pages.length) return 0;
  if (unitId) {
    const hit = plan.pageIndexByUnitId.get(unitId);
    if (hit !== undefined) return hit;
  }
  return 0;
}
