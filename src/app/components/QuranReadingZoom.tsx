import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Button } from "./ui/button";
import { MushafChromeButton } from "./MushafReadingChrome";
import { Plus, Maximize as ExpandCorners } from "./icons";
import { InlineQuranReading, InlineQuranZoomHeader } from "./InlineQuranReading";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
import { type QuranReadingWord } from "./quranReadingPortions";
import { EnlargedQuran } from "./EnlargedQuran";
import "./quran-reading-zoom.css";

/** A separately named view: canonical pages stay mounted and keep their geometry. */
export function QuranReadingZoom({
  words,
  language,
  title,
  children,
  gestureSelector,
  returnLabel,
  onOpen,
  inline = false,
  disabled = false,
  requestedScale = 100,
  onResetScale,
  onOpenChange,
  pageNumber,
  surahName,
  juzNumber,
  pageNavigation,
  onPreviousPage,
  onNextPage,
  tools,
  fullscreen,
  playback,
}: {
  words: readonly QuranReadingWord[];
  language: AppLanguage;
  title?: string;
  children: (trigger: ReactNode, enlarged?: ReactNode, zoomHeader?: ReactNode) => ReactNode;
  gestureSelector?: string;
  returnLabel?: string;
  onOpen?: () => void;
  inline?: boolean;
  disabled?: boolean;
  requestedScale?: number;
  onResetScale?: () => void;
  onOpenChange?: (open: boolean) => void;
  pageNumber?: number;
  surahName?: string;
  juzNumber?: number;
  pageNavigation?: ReactNode;
  onPreviousPage?: () => void;
  onNextPage?: () => void;
  tools?: (onReturn: () => void, scale: number, onScale: (value: number) => void) => ReactNode;
  fullscreen?: { active: boolean; onToggle: () => void };
  playback?: ReactNode;
}) {
  const boundary = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [snapshot, setSnapshot] = useState<readonly QuranReadingWord[] | null>(null);
  const [scale, setScale] = useState(150);
  const [anchor, setAnchor] = useState(0);
  const [context, setContext] = useState(title);
  const [baseFont, setBaseFont] = useState(23);
  const isOpen = Boolean(snapshot) && !disabled;
  useEffect(() => {
    onOpenChange?.(isOpen);
  }, [isOpen, onOpenChange]);
  useEffect(() => () => onOpenChange?.(false), [onOpenChange]);
  useEffect(() => {
    if (disabled) setSnapshot(null);
  }, [disabled]);
  const close = useCallback(() => {
    setSnapshot(null);
    onResetScale?.();
  }, [onResetScale]);
  const previouslyOpen = useRef(false);
  useLayoutEffect(() => {
    if (!snapshot && previouslyOpen.current) {
      const target = opener.current?.closest("[hidden]")
        ? boundary.current?.querySelector<HTMLButtonElement>('[data-testid="mushaf-tools-toggle"]')
        : opener.current;
      target?.focus({ preventScroll: true });
    }
    previouslyOpen.current = Boolean(snapshot);
  }, [snapshot]);
  const changeInlineScale = useCallback(
    (value: number) => {
      if (value <= 100) close();
      else setScale(Math.max(125, Math.min(250, Math.round(value / 25) * 25)));
    },
    [close],
  );
  useEffect(() => {
    if (!inline || !snapshot) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[role="dialog"], [data-dropdown-surface], [data-toolbar-panel]')) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [close, inline, snapshot]);
  const open = useCallback(
    (zoom = 150, target?: Element | null) => {
      if (!words.length || disabled) return;
      const node = target?.closest<HTMLElement>("[data-zoom-word], [data-verse-key], [data-listening-verse]");
      const id = node?.dataset.zoomWord;
      const verse = node?.dataset.verseKey ?? node?.dataset.listeningVerse;
      const index = words.findIndex((word) => (id ? word.id === id : verse ? word.verseKey === verse : false));
      if (inline) {
        const line = boundary.current?.querySelector<HTMLElement>(".mushaf-paper [data-mushaf-line-content]");
        const rootScale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
        const pageScale =
          parseFloat(
            getComputedStyle(line?.closest(".mushaf-paper") ?? document.documentElement).getPropertyValue(
              "--mushaf-magnification",
            ),
          ) || 1;
        const normalSize = line ? parseFloat(getComputedStyle(line).fontSize) / rootScale / pageScale : 23;
        setBaseFont(Number.isFinite(normalSize) && normalSize > 0 ? normalSize : 23);
      }
      setAnchor(Math.max(0, index));
      setScale(Math.max(125, Math.min(250, Math.round(zoom / 25) * 25)));
      setContext(title);
      setSnapshot([...words]);
      onOpen?.();
    },
    [words, title, onOpen, inline, disabled],
  );

  const previousRequest = useRef(100);
  useEffect(() => {
    if (requestedScale > 100 && previousRequest.current !== requestedScale) {
      previousRequest.current = requestedScale;
      open(requestedScale);
    } else if (requestedScale <= 100) previousRequest.current = 100;
  }, [requestedScale, open]);

  // Native non-passive capture owns only multi-touch inside the reading surface.
  // Prevent the synthetic click from also counting, opening a gloss or turning a page.
  useEffect(() => {
    const root = boundary.current;
    if (!root || disabled) return;
    let pinch: { distance: number; ratio: number; target: Element | null } | null = null;
    let suppressUntil = 0;
    let firstPointer: { target: Element; id: number } | null = null;
    const distance = (event: TouchEvent) =>
      Math.hypot(
        event.touches[0]!.clientX - event.touches[1]!.clientX,
        event.touches[0]!.clientY - event.touches[1]!.clientY,
      );
    const capture = (event: TouchEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[role="dialog"]') || (gestureSelector && !target?.closest(gestureSelector))) return;
      if (event.touches.length >= 2) {
        if (!pinch) pinch = { distance: Math.max(1, distance(event)), ratio: 1, target };
        else pinch.ratio = distance(event) / pinch.distance;
        suppressUntil = performance.now() + 700;
        event.preventDefault();
        event.stopPropagation();
      } else if (pinch) {
        event.preventDefault();
        event.stopPropagation();
        if (event.touches.length === 0) {
          const finished = pinch;
          pinch = null;
          if (event.type !== "touchcancel" && finished.ratio > 1.12) {
            if (inline && snapshot) changeInlineScale(scale * finished.ratio);
            else open(100 * finished.ratio, finished.target);
          } else if (event.type !== "touchcancel" && inline && snapshot && finished.ratio < 0.88)
            changeInlineScale(scale * finished.ratio);
        }
      }
    };
    const suppress = (event: Event) => {
      if (
        performance.now() < suppressUntil &&
        !(event.target instanceof Element && event.target.closest('[role="dialog"]'))
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const pointer = (event: PointerEvent) => {
      if (
        event.pointerType !== "touch" ||
        !(event.target instanceof Element) ||
        event.target.closest('[role="dialog"]')
      )
        return;
      if (event.type === "pointerdown" && event.isPrimary) firstPointer = { target: event.target, id: event.pointerId };
      if (event.type === "pointerdown" && !event.isPrimary) {
        suppressUntil = performance.now() + 700;
        if (firstPointer)
          firstPointer.target.dispatchEvent(
            new PointerEvent("pointercancel", { bubbles: true, pointerId: firstPointer.id, pointerType: "touch" }),
          );
      }
      if (pinch || performance.now() < suppressUntil) {
        event.stopPropagation();
      }
    };
    const options = { capture: true, passive: false };
    for (const name of ["touchstart", "touchmove", "touchend", "touchcancel"])
      root.addEventListener(name, capture as EventListener, options);
    root.addEventListener("click", suppress, true);
    for (const name of ["pointerdown", "pointermove", "pointerup"])
      root.addEventListener(name, pointer as EventListener, true);
    return () => {
      for (const name of ["touchstart", "touchmove", "touchend", "touchcancel"])
        root.removeEventListener(name, capture as EventListener, true);
      root.removeEventListener("click", suppress, true);
      for (const name of ["pointerdown", "pointermove", "pointerup"])
        root.removeEventListener(name, pointer as EventListener, true);
    };
  }, [gestureSelector, open, disabled, inline, snapshot, scale, changeInlineScale]);

  const triggerProps = {
    ref: opener,
    className: "quran-zoom-trigger",
    "aria-label": t(language, "quranZoom.open"),
    title: t(language, "quranZoom.open"),
    disabled: !words.length || disabled,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      if (inline && snapshot) close();
      else open();
    },
  };
  const trigger = inline ? (
    <MushafChromeButton {...triggerProps} aria-pressed={Boolean(snapshot)} dir={language === "ar" ? "rtl" : "ltr"}>
      <ExpandCorners size={20} aria-hidden="true" />
      <span className="quran-zoom-label">{t(language, "quranZoom.shortOpen")}</span>
    </MushafChromeButton>
  ) : (
    <Button {...triggerProps} variant="outline" aria-haspopup="dialog">
      <Plus size={16} aria-hidden="true" />
      <span>{t(language, "quranZoom.open")}</span>
    </Button>
  );
  return (
    <div ref={boundary} className="contents" data-quran-zoom-boundary="">
      {children(
        trigger,
        inline && !disabled && snapshot ? (
          <InlineQuranReading
            key={title}
            words={words}
            language={language}
            initialAnchor={context === title ? anchor : 0}
            scale={scale}
            baseFont={baseFont}
            onClose={close}
            pageNavigation={pageNavigation}
            onPreviousPage={onPreviousPage}
            onNextPage={onNextPage}
          />
        ) : undefined,
        inline && !disabled && snapshot ? (
          <InlineQuranZoomHeader
            language={language}
            scale={scale}
            onScale={changeInlineScale}
            onClose={close}
            surahName={surahName}
            tools={tools?.(close, scale, changeInlineScale)}
            fullscreen={fullscreen}
            playback={playback}
            juzNumber={juzNumber}
            pageLabel={
              pageNumber === undefined
                ? undefined
                : t(language, "mushaf.pageLabel", { page: formatNumerals(pageNumber, language) })
            }
          />
        ) : undefined,
      )}
      {!inline && !disabled && snapshot && (
        <EnlargedQuran
          words={snapshot}
          language={language}
          title={context}
          initialAnchor={anchor}
          scale={scale}
          onScale={setScale}
          onClose={() => setSnapshot(null)}
          returnLabel={returnLabel}
          returnFocusRef={opener}
        />
      )}
    </div>
  );
}
