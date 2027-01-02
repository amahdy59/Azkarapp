import { SourcePill, sourcePillLabel } from "./SourcePill";
import { createElement, Fragment, type ReactNode } from "react";
import { BookmarkAdd, BookmarkCheck, Copy, Repeat, Share2 } from "./icons";
import type { LearningNode } from "../learning/types";
import { UmrahStageArtwork } from "./UmrahStageArtwork";
import { LearningDiagram } from "./LearningDiagram";
import { BookSectionOrnament } from "./BookSectionOrnament";
import { BookCoverBackground } from "./BookCoverBackground";
import { planReadingCallouts } from "../learning/readingCallouts";
import { learningNodeText } from "../learning/readingPages";
import { splitInlineReference, type LearningEndnote } from "../learning/readingEndnotes";
import { extractPassageMeta, type LearningPassageActionItem } from "../learning/readingPassages";
import { learningT } from "../i18n/learning";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
import { IslamicContentCard } from "./IslamicContentCard";
import reviewStyles from "./umrah-learning.css?inline";

function normalizeSearchChar(ch: string): string {
  return ch
    .replace(/[\u064b-\u065f]|\u0670|\u0640|[\u06d6-\u06ed]/gu, "")
    .replace(/[أإآٱ]/gu, "ا")
    .replace(/ى/gu, "ي")
    .replace(/ة/gu, "ه")
    .toLowerCase();
}

function renderHighlightedText(text: string, rawQuery: string): ReactNode {
  const qChars = [...rawQuery.trim()].map(normalizeSearchChar).join("");
  if (qChars.length < 2) return text;
  const segments: { norm: string; start: number; end: number }[] = [];
  let i = 0;
  while (i < text.length) {
    const code = text.codePointAt(i)!;
    const len = code > 0xffff ? 2 : 1;
    let j = i + len;
    while (j < text.length && /\p{M}/u.test(text[j]!)) j += 1;
    const norm = normalizeSearchChar(text.slice(i, i + len));
    if (norm) {
      segments.push({ norm, start: i, end: j });
    } else if (segments.length) {
      segments[segments.length - 1]!.end = j;
    }
    i = j;
  }
  const normJoined = segments.map((s) => s.norm).join("");
  if (!normJoined.includes(qChars)) return text;

  // Build mapping from concatenated normJoined char index to segment bounds.
  const charStart: number[] = [];
  const charEnd: number[] = [];
  for (const seg of segments) {
    for (let k = 0; k < seg.norm.length; k += 1) {
      charStart.push(seg.start);
      charEnd.push(seg.end);
    }
  }
  const parts: ReactNode[] = [];
  let cursor = 0;
  let searchFrom = 0;
  while (searchFrom <= normJoined.length - qChars.length) {
    const matchIdx = normJoined.indexOf(qChars, searchFrom);
    if (matchIdx < 0) break;
    const origStart = charStart[matchIdx]!;
    const origEnd = charEnd[matchIdx + qChars.length - 1]!;
    if (origStart > cursor) parts.push(text.slice(cursor, origStart));
    parts.push(
      <mark key={origStart} className="learn-search-match" data-search-match="true">
        {text.slice(origStart, origEnd)}
      </mark>,
    );
    cursor = origEnd;
    searchFrom = matchIdx + qChars.length;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts.length ? <>{parts}</> : text;
}
/** Renders validated publication data as native, selectable HTML. */
export function LearningContent({
  nodes,
  images,
  linkFor,
  onNavigate,
  coverBookId,
  includeStyles = true,
  endnotes,
  language = "en",
  bookLanguage = "ar",
  onEndnote,
  repeatedItemLabels,
  unitId,
  sourcePage,
  bookTitle,
  searchQuery,
  savedPassageIds,
  onCopyPassage,
  onSharePassage,
  onBookmarkPassage,
  onCountPassage,
}: {
  nodes: LearningNode[];
  images: Record<string, string>;
  linkFor: (unitId: string) => string;
  onNavigate: (unitId: string) => void;
  coverBookId?: string;
  includeStyles?: boolean;
  endnotes?: { omitted: ReadonlySet<LearningNode>; after: ReadonlyMap<LearningNode, LearningEndnote[]> };
  language?: AppLanguage;
  bookLanguage?: "ar" | "en";
  onEndnote?: (number: number) => void;
  repeatedItemLabels?: ReadonlySet<LearningNode>;
  unitId?: string;
  sourcePage?: number;
  bookTitle?: string;
  searchQuery?: string;
  savedPassageIds?: ReadonlySet<string>;
  onCopyPassage?: (passage: LearningPassageActionItem) => void;
  onSharePassage?: (passage: LearningPassageActionItem) => void;
  onBookmarkPassage?: (passage: LearningPassageActionItem) => void;
  onCountPassage?: (passage: LearningPassageActionItem) => void;
}) {
  const callouts = planReadingCallouts(nodes);
  const moved = new Set(callouts.map(({ note }) => note));
  let passageOrdinal = 0;
  const embedsMarker = (node: LearningNode) =>
    typeof node !== "string" && !["ol", "ul", "dl", "table", "thead", "tbody", "tfoot", "tr", "a"].includes(node.tag);
  const renderMarker = (node: LearningNode, key?: string) => {
    const notes = endnotes?.after.get(node);
    return notes?.length ? (
      <button
        key={key}
        type="button"
        className="learn-endnote-marker"
        data-endnote={notes[0]!.number}
        aria-label={learningT(language, "sourceNoteNumber", { number: notes.map((note) => note.number).join(", ") })}
        onClick={() => onEndnote?.(notes[0]!.number)}
      >
        <sup>{notes.map((note) => note.number).join(", ")}</sup>
      </button>
    ) : null;
  };
  const render = (node: LearningNode, key: number | string, topLevelPassage = false, listItem = false): ReactNode => {
    if (typeof node === "string") {
      const parts = splitInlineReference(node);
      const q = searchQuery?.trim() || "";
      return parts.reference ? (
        <span key={key}>
          {q ? renderHighlightedText(parts.text, q) : parts.text}
          <SourcePill language={language}>
            {q ? renderHighlightedText(sourcePillLabel(parts.reference), q) : parts.reference}
          </SourcePill>
        </span>
      ) : q ? (
        <Fragment key={key}>{renderHighlightedText(node, q)}</Fragment>
      ) : (
        node
      );
    }
    const renderChildren = (parts = node.children) => (
      <>
        {renderGroup(parts)}
        {embedsMarker(node) && renderMarker(node)}
      </>
    );
    const text = (part: LearningNode): string => (typeof part === "string" ? part : part.children.map(text).join(""));
    const itemNumber = node.className === "metadata" && /^(?:Item\s+)?[0-9٠-٩]+$/u.test(text(node).trim());
    const className = node.className ? `learn-${node.className}` : undefined;
    if (node.tag === "diagram")
      return (
        <LearningDiagram
          key={key}
          kind={node.diagram!}
          title={node.label!}
          description={node.alt!}
          language={node.lang}
        >
          {renderChildren()}
        </LearningDiagram>
      );
    if (node.tag === "illustration") return <UmrahStageArtwork key={key} stage={node.artwork!} />;
    if (node.tag === "img")
      return images[node.asset!] ? (
        <img key={key} src={images[node.asset!]} alt={node.alt || ""} loading="lazy" decoding="async" />
      ) : (
        <div key={key} className="learn-photo-placeholder" role="img" aria-label={node.alt || undefined} />
      );
    if (node.tag === "a")
      return node.target || node.href ? (
        <a
          key={key}
          className={`learn-source-link${className ? ` ${className}` : ""}`}
          href={node.target ? linkFor(node.target) : node.href}
          onClick={(event) => {
            if (!node.target || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
              return;
            event.preventDefault();
            onNavigate(node.target!);
          }}
        >
          {renderChildren()}
        </a>
      ) : (
        <span key={key}>{renderChildren()}</span>
      );
    const passageMeta =
      topLevelPassage &&
      !coverBookId &&
      unitId &&
      sourcePage &&
      bookTitle &&
      (onCopyPassage || onBookmarkPassage || onSharePassage || onCountPassage)
        ? extractPassageMeta(node, {
            bookTitle,
            language: bookLanguage,
            unitId,
            sourcePage,
            ordinal: ++passageOrdinal,
          })
        : null;
    const isSaved = passageMeta ? Boolean(savedPassageIds?.has(passageMeta.id)) : false;
    const actionBar =
      passageMeta &&
      (onBookmarkPassage || onCopyPassage || onSharePassage || (onCountPassage && passageMeta.suggestedCount)) ? (
        <div
          className="learn-passage-actions"
          role="group"
          aria-label={passageMeta.title}
          data-source-unit={passageMeta.unitId}
          data-source-page={String(passageMeta.sourcePage)}
        >
          {onBookmarkPassage && (
            <button
              type="button"
              className="learn-passage-action"
              aria-pressed={isSaved}
              aria-label={learningT(language, isSaved ? "unbookmarkPassage" : "bookmarkPassage")}
              onClick={() => onBookmarkPassage(passageMeta)}
            >
              {isSaved ? <BookmarkCheck size={16} aria-hidden="true" /> : <BookmarkAdd size={16} aria-hidden="true" />}
              <span>{learningT(language, isSaved ? "unbookmarkPassage" : "bookmarkPassage")}</span>
            </button>
          )}
          {onCopyPassage && (
            <button
              type="button"
              className="learn-passage-action"
              aria-label={learningT(language, "copyPassage")}
              onClick={() => onCopyPassage(passageMeta)}
            >
              <Copy size={16} aria-hidden="true" />
              <span>{learningT(language, "copyPassage")}</span>
            </button>
          )}
          {onSharePassage && (
            <button
              type="button"
              className="learn-passage-action"
              aria-label={learningT(language, "sharePassage")}
              onClick={() => onSharePassage(passageMeta)}
            >
              <Share2 size={16} aria-hidden="true" />
              <span>{learningT(language, "sharePassage")}</span>
            </button>
          )}
          {onCountPassage && Boolean(passageMeta.suggestedCount) && (
            <button
              type="button"
              className="learn-passage-action"
              aria-label={learningT(language, "countPassage")}
              onClick={() => onCountPassage(passageMeta)}
            >
              <Repeat size={16} aria-hidden="true" />
              <span>
                {learningT(language, "countPassage")}
                {passageMeta.suggestedCount ? ` (${formatNumerals(passageMeta.suggestedCount, language)})` : ""}
              </span>
            </button>
          )}
        </div>
      ) : null;

    const last = node.children.findLast((child) => typeof child !== "string" || child.trim());
    const compactSource =
      actionBar &&
      node.className === "panel" &&
      node.tag === "div" &&
      typeof last === "object" &&
      last.className === "meta" &&
      ["div", "p", "span"].includes(last.tag) &&
      learningNodeText(last).trim().length <= 40
        ? last
        : undefined;
    const children = renderChildren(compactSource ? node.children.filter((part) => part !== compactSource) : undefined);
    const isContentCard =
      !coverBookId &&
      topLevelPassage &&
      node.className === "panel" &&
      ["article", "blockquote", "div", "figure", "section"].includes(node.tag);
    const elementProps = {
      key,
      className,
      lang: node.lang,
      dir: node.dir,
      scope: node.scope,
      hidden: repeatedItemLabels?.has(node) || undefined,
      "data-item-number": itemNumber || undefined,
      ...(listItem ? { role: "listitem" } : {}),
      ...(node.tag === "aside" ? { role: "note" } : {}),
      ...(node.tag === "ol" && node.className === "steps" ? { role: "list" } : {}),
    };
    const elementContent =
      node.tag === "br" ? undefined : node.tag === "h2" ? (
        <>
          <BookSectionOrnament />
          {children}
        </>
      ) : actionBar ? (
        <>
          {children}
          {compactSource ? (
            <div className="learn-passage-footer">
              {renderGroup([compactSource])}
              {actionBar}
            </div>
          ) : node.tag === "dl" ? (
            <dd className="learn-passage-actions-item">{actionBar}</dd>
          ) : (
            actionBar
          )}
        </>
      ) : (
        children
      );
    const element = isContentCard ? (
      <IslamicContentCard
        {...elementProps}
        as={node.tag as "article" | "blockquote" | "div" | "figure" | "section"}
        variant="compact"
      >
        {elementContent}
      </IslamicContentCard>
    ) : (
      createElement(node.tag, elementProps, elementContent)
    );
    return element;
  };
  const renderGroupNode = (node: LearningNode, key: number, topLevel: boolean): ReactNode[] => {
    if (endnotes?.omitted.has(node) || (typeof node !== "string" && moved.has(node))) return [];
    const adjacent = callouts.filter(({ anchor }) => anchor === node);
    const isStructuralWrapper =
      typeof node !== "string" && node.tag === "div" && (!node.className || node.className === "text");
    return [
      ...adjacent.filter(({ before }) => before).map(({ note }, index) => render(note, `before-${key}-${index}`)),
      isStructuralWrapper ? (
        <Fragment key={key}>{renderGroup(node.children, topLevel)}</Fragment>
      ) : (
        render(node, key, topLevel)
      ),
      ...(!embedsMarker(node) ? [renderMarker(node, `endnote-${key}`)] : []),
      ...adjacent.filter(({ before }) => !before).map(({ note }, index) => render(note, `after-${key}-${index}`)),
    ];
  };
  const isNumberedPanel = (node: LearningNode) =>
    typeof node !== "string" &&
    node.tag === "div" &&
    node.className === "panel" &&
    node.children.some(
      (child) =>
        typeof child !== "string" &&
        child.className === "metadata" &&
        /^(?:Item\s+)?[0-9٠-٩]+$/u.test(learningNodeText(child).trim()),
    );
  const isNumberedSourceRow = (node: LearningNode) =>
    typeof node !== "string" &&
    node.tag === "div" &&
    node.children.some(
      (child) =>
        typeof child !== "string" &&
        child.tag === "span" &&
        child.className === "number" &&
        /^[0-9٠-٩]+$/u.test(learningNodeText(child).trim()),
    );
  const renderGroup = (group: LearningNode[], topLevel = false): ReactNode[] => {
    if (!topLevel) {
      const output: ReactNode[] = [];
      let numbered: { row: LearningNode; key: number }[] = [];
      const flushNumbered = () => {
        if (numbered.length >= 2) {
          output.push(
            <ol key={`numbered-source-${numbered[0]!.key}`} className="learn-numbered-source-list">
              {numbered.map(({ row, key }) => (
                <li key={key}>{typeof row !== "string" ? renderGroup(row.children) : null}</li>
              ))}
            </ol>,
          );
        } else {
          numbered.forEach(({ row, key }) => output.push(...renderGroupNode(row, key, false)));
        }
        numbered = [];
      };
      group.forEach((node, key) => {
        if (isNumberedSourceRow(node) && !callouts.some(({ anchor }) => anchor === node)) {
          numbered.push({ row: node, key });
        } else if (typeof node === "string" && !node.trim() && numbered.length) {
          // Source whitespace separates rows but has no spoken or visual meaning.
        } else {
          flushNumbered();
          output.push(...renderGroupNode(node, key, false));
        }
      });
      flushNumbered();
      return output;
    }
    const output: ReactNode[] = [];
    let numbered: LearningNode[] = [];
    const flushNumbered = () => {
      if (!numbered.length) return;
      const items = numbered;
      numbered = [];
      output.push(
        <div key={`numbered-list-${output.length}`} className="learn-card-list" role="list">
          {items.map((node, index) => render(node, `numbered-${index}`, true, true))}
        </div>,
      );
    };
    group.forEach((node, key) => {
      const eligible =
        (isNumberedPanel(node) && typeof node !== "string" && !callouts.some(({ anchor }) => anchor === node)) ||
        (numbered.length > 0 && typeof node === "string" && !node.trim());
      if (eligible) numbered.push(node);
      else {
        flushNumbered();
        output.push(...renderGroupNode(node, key, topLevel));
      }
    });
    flushNumbered();
    return output;
  };
  return (
    <>
      {includeStyles && <style>{reviewStyles}</style>}
      {coverBookId ? (
        <BookCoverBackground bookId={coverBookId}>{renderGroup(nodes, false)}</BookCoverBackground>
      ) : (
        renderGroup(nodes, true)
      )}
    </>
  );
}
