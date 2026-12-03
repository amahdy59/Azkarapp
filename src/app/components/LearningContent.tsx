import { createElement, type ReactNode } from "react";
import type { LearningNode } from "../learning/types";
import { UmrahStageArtwork } from "./UmrahStageArtwork";
import { LearningDiagram } from "./LearningDiagram";
import { BookSectionOrnament } from "./BookSectionOrnament";
import { BookCoverBackground } from "./BookCoverBackground";
import { planReadingCallouts } from "../learning/readingCallouts";
import reviewStyles from "./umrah-learning.css?inline";
/** Renders validated publication data as native, selectable HTML. */
export function LearningContent({
  nodes,
  images,
  linkFor,
  onNavigate,
  coverBookId,
}: {
  nodes: LearningNode[];
  images: Record<string, string>;
  linkFor: (unitId: string) => string;
  onNavigate: (unitId: string) => void;
  coverBookId?: string;
}) {
  const callouts = planReadingCallouts(nodes);
  const moved = new Set(callouts.map(({ note }) => note));
  const render = (node: LearningNode, key: number | string): ReactNode => {
    if (typeof node === "string") return node;
    const children = renderGroup(node.children);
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
      if (typeof node !== "string" && moved.has(node)) return [];
      const adjacent = callouts.filter(({ anchor }) => anchor === node);
      return [
        ...adjacent.filter(({ before }) => before).map(({ note }, index) => render(note, `before-${key}-${index}`)),
        render(node, key),
        ...adjacent.filter(({ before }) => !before).map(({ note }, index) => render(note, `after-${key}-${index}`)),
      ];
    });
  return (
    <>
      <style>{reviewStyles}</style>
      {coverBookId ? (
        <BookCoverBackground bookId={coverBookId}>{renderGroup(nodes)}</BookCoverBackground>
      ) : (
        renderGroup(nodes)
      )}
    </>
  );
}
