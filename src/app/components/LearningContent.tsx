import { createElement, type ReactNode } from "react";
import type { LearningNode } from "../learning/types";
import { UmrahStageArtwork } from "./UmrahStageArtwork";
import { LearningDiagram } from "./LearningDiagram";
import { BookSectionOrnament } from "./BookSectionOrnament";
import { BookCoverBackground } from "./BookCoverBackground";
import { planReadingCallouts } from "../learning/readingCallouts";
import { splitInlineReference, type LearningEndnote } from "../learning/readingEndnotes";
import { learningT } from "../i18n/learning";
import type { AppLanguage } from "../types";
import reviewStyles from "./umrah-learning.css?inline";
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
  onEndnote,
  repeatedItemLabels,
}: {
  nodes: LearningNode[];
  images: Record<string, string>;
  linkFor: (unitId: string) => string;
  onNavigate: (unitId: string) => void;
  coverBookId?: string;
  includeStyles?: boolean;
  endnotes?: { omitted: ReadonlySet<LearningNode>; after: ReadonlyMap<LearningNode, LearningEndnote[]> };
  language?: AppLanguage;
  onEndnote?: (number: number) => void;
  repeatedItemLabels?: ReadonlySet<LearningNode>;
}) {
  const callouts = planReadingCallouts(nodes);
  const moved = new Set(callouts.map(({ note }) => note));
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
  const render = (node: LearningNode, key: number | string): ReactNode => {
    if (typeof node === "string") {
      const parts = splitInlineReference(node);
      return parts.reference ? (
        <span key={key}>
          {parts.text}
          <small className="learn-inline-reference">{parts.reference}</small>
        </span>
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
      ) : (
        children
      ),
    );
    return element;
  };
  const renderGroup = (group: LearningNode[]): ReactNode[] =>
    group.flatMap((node, key) => {
      if (endnotes?.omitted.has(node) || (typeof node !== "string" && moved.has(node))) return [];
      const adjacent = callouts.filter(({ anchor }) => anchor === node);
      return [
        ...adjacent.filter(({ before }) => before).map(({ note }, index) => render(note, `before-${key}-${index}`)),
        render(node, key),
        ...(!embedsMarker(node) ? [renderMarker(node, `endnote-${key}`)] : []),
        ...adjacent.filter(({ before }) => !before).map(({ note }, index) => render(note, `after-${key}-${index}`)),
      ];
    });
  return (
    <>
      {includeStyles && <style>{reviewStyles}</style>}
      {coverBookId ? (
        <BookCoverBackground bookId={coverBookId}>{renderGroup(nodes)}</BookCoverBackground>
      ) : (
        renderGroup(nodes)
      )}
    </>
  );
}
