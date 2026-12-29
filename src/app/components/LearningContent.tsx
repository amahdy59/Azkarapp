import { createElement, Fragment, type ReactNode } from "react";
import { BookmarkAdd, BookmarkCheck, Copy, Repeat, Share2 } from "./icons";
import type { LearningNode } from "../learning/types";
import { UmrahStageArtwork } from "./UmrahStageArtwork";
import { LearningDiagram } from "./LearningDiagram";
import { BookSectionOrnament } from "./BookSectionOrnament";
import { BookCoverBackground } from "./BookCoverBackground";
import { planReadingCallouts } from "../learning/readingCallouts";
import { splitInlineReference, type LearningEndnote } from "../learning/readingEndnotes";
import { extractPassageMeta, type LearningPassageActionItem } from "../learning/readingPassages";
import { learningT } from "../i18n/learning";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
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
  const render = (node: LearningNode, key: number | string, topLevelPassage = false): ReactNode => {
    if (typeof node === "string") {
      const parts = splitInlineReference(node);
      const q = searchQuery?.trim() || "";
      return parts.reference ? (
        <span key={key}>
          {q ? renderHighlightedText(parts.text, q) : parts.text}
          <small className="learn-inline-reference">
            {q ? renderHighlightedText(parts.reference, q) : parts.reference}
          </small>
        </span>
      ) : q ? (
        <Fragment key={key}>{renderHighlightedText(node, q)}</Fragment>
      ) : (
        node
      );
    }
    const children = (
      <>
        {renderGroup(node.children)}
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
          {children}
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
          {children}
        </a>
      ) : (
        <span key={key}>{children}</span>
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

    const element = createElement(
      node.tag,
      {
        key,
        className,
        lang: node.lang,
        dir: node.dir,
        scope: node.scope,
        hidden: repeatedItemLabels?.has(node) || undefined,
        "data-item-number": itemNumber || undefined,
        ...(node.tag === "aside" ? { role: "note" } : {}),
        ...(node.tag === "ol" && node.className === "steps" ? { role: "list" } : {}),
      },
      node.tag === "br" ? undefined : node.tag === "h2" ? (
        <>
          <BookSectionOrnament />
          {children}
        </>
      ) : actionBar ? (
        <>
          {children}
          {node.tag === "dl" ? <dd className="learn-passage-actions-item">{actionBar}</dd> : actionBar}
        </>
      ) : (
        children
      ),
    );
    return element;
  };
  const renderGroup = (group: LearningNode[], topLevel = false): ReactNode[] =>
    group.flatMap((node, key) => {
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
    });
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
