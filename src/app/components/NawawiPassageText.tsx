import * as Popover from "@radix-ui/react-popover";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSafeAreaCollisionPadding } from "../hooks/useSafeAreaCollisionPadding";
import type { AppLanguage } from "../types";
import { ListeningWordText } from "./ListeningWordText";

export function NawawiPassageText({
  text,
  terms,
  cue,
  language,
}: {
  text: string;
  terms: { term: string; definition: string }[];
  cue: { startOffset: number; endOffset: number } | null;
  language: AppLanguage;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const pinned = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function close() {
    clearTimeout(timer.current);
    pinned.current = false;
    setOpen(null);
  }
  function leave() {
    if (!pinned.current) timer.current = setTimeout(close, 180);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  const padding = useSafeAreaCollisionPadding();
  const parts = useMemo(() => {
    const parts: { start: number; text: string; definition?: string }[] = [];
    let end = 0;
    const matches = terms
      .map((entry) => ({ ...entry, start: text.indexOf(entry.term) }))
      .filter((entry) => entry.start >= 0)
      .sort((a, b) => a.start - b.start || b.term.length - a.term.length);
    for (const match of matches) {
      if (match.start < end) continue;
      if (match.start > end) parts.push({ start: end, text: text.slice(end, match.start) });
      parts.push({ start: match.start, text: match.term, definition: match.definition });
      end = match.start + match.term.length;
    }
    if (end < text.length) parts.push({ start: end, text: text.slice(end) });
    return parts;
  }, [text, terms]);
  return parts.map((part) => {
    const content = (
      <ListeningWordText
        key={part.start}
        text={part.text}
        cue={cue ? { startOffset: cue.startOffset - part.start, endOffset: cue.endOffset - part.start } : null}
      />
    );
    if (!part.definition) return content;
    return (
      <Popover.Root
        key={part.start}
        open={open === part.start}
        onOpenChange={(value) => {
          if (value) {
            setOpen(part.start);
            pinned.current = true;
          } else close();
        }}
      >
        <Popover.Trigger asChild>
          <button
            type="button"
            className="nawawi-glossary-word"
            onPointerEnter={(event) => {
              clearTimeout(timer.current);
              if (event.pointerType === "mouse" && !pinned.current)
                timer.current = setTimeout(() => setOpen(part.start), 200);
            }}
            onPointerLeave={() => {
              clearTimeout(timer.current);
              leave();
            }}
            onClick={(event) => {
              event.preventDefault();
              clearTimeout(timer.current);
              if (pinned.current && open === part.start) close();
              else {
                pinned.current = true;
                setOpen(part.start);
              }
            }}
          >
            {content}
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            data-dropdown-surface=""
            data-overlay-surface="contextual"
            className="nawawi-popover nawawi-definition"
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={leave}
            sideOffset={6}
            collisionPadding={padding}
            lang={language}
            dir={language === "ar" ? "rtl" : "ltr"}
            aria-label={part.text}
          >
            <strong>{part.text}</strong>
            <span>{part.definition}</span>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    );
  });
}
