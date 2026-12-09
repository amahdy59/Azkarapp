import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Modal } from "./ResponsiveSheet";
import { EnlargedReadingToolbar } from "./EnlargedReadingToolbar";
import { AyahMarker } from "./AyahMarker";
import { QURAN_TEXT_STYLE } from "../quranTypography";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { portionForWord, type QuranReadingWord } from "./quranReadingPortions";
import { useOverlayBack } from "../hooks/useOverlayBack";

export function EnlargedQuran({
  words,
  language,
  title,
  initialAnchor,
  scale,
  onScale,
  onClose,
  returnLabel,
  returnFocusRef,
  inline = false,
  continuous = false,
  baseFont = 23,
  focusOnMount = true,
  dismissable = true,
  followAnchor,
  onBrowse,
  activeWordId,
  navigationHost,
  pageNavigation,
  onPreviousPage,
  onNextPage,
}: {
  words: readonly QuranReadingWord[];
  language: AppLanguage;
  title?: string;
  initialAnchor: number;
  scale: number;
  onScale: (scale: number) => void;
  onClose: () => void;
  returnLabel?: string;
  returnFocusRef?: React.RefObject<HTMLButtonElement>;
  inline?: boolean;
  continuous?: boolean;
  baseFont?: number;
  focusOnMount?: boolean;
  dismissable?: boolean;
  followAnchor?: number;
  onBrowse?: () => void;
  activeWordId?: string;
  navigationHost?: HTMLElement | null;
  pageNavigation?: ReactNode;
  onPreviousPage?: () => void;
  onNextPage?: () => void;
}) {
  const hint = useId();
  const inlineRoot = useRef<HTMLDivElement>(null);
  const backDismiss = useOverlayBack(inline && dismissable, onClose);
  useLayoutEffect(() => {
    if (inline && focusOnMount) inlineRoot.current?.focus({ preventScroll: true });
  }, [inline, focusOnMount]);
  const viewport = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [portions, setPortions] = useState<[number, number][]>([[0, words.length]]);
  const [anchor, setAnchor] = useState(initialAnchor);
  useEffect(() => {
    if (followAnchor !== undefined && followAnchor >= 0) setAnchor(followAnchor);
  }, [followAnchor]);
  const [font, setFont] = useState(32);
  const [layout, setLayout] = useState(0);
  const [ready, setReady] = useState(false);
  const current = portionForWord(portions, anchor);
  const range = portions[current];
  const renderWord = (word: QuranReadingWord, index: number, measuring = false) => (
    <span
      key={word.id}
      data-zoom-word={word.id}
      data-measure-word={measuring ? index : undefined}
      data-playback-word={!measuring && word.id === activeWordId ? "true" : undefined}
      style={{
        fontFamily: word.glyph ? word.fontFamily : undefined,
        fontPalette: word.glyph ? word.fontPalette : undefined,
        filter: word.glyph ? word.filter : undefined,
      }}
    >
      {word.glyph ? (
        <>
          <span aria-hidden="true">{word.glyph}</span>
          <span className="sr-only">{word.text}</span>
        </>
      ) : word.endAyah ? (
        <AyahMarker number={word.endAyah} language={language} />
      ) : (
        word.text
      )}
    </span>
  );
  const requestedFont = (scale / 100) * baseFont;
  useLayoutEffect(() => {
    setReady(false);
    setFont(requestedFont * ((parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16));
  }, [requestedFont, layout]);
  useLayoutEffect(() => {
    const frame = viewport.current,
      text = measure.current;
    if (!frame || !text || !frame.clientHeight) return;
    if (continuous) {
      // Only constrain an individual unbroken word to the available width.
      // Page height never reduces the requested reading size or hides words.
      const widest = Math.max(
        1,
        ...[...text.querySelectorAll<HTMLElement>("[data-measure-word]")].map(
          (node) => node.getBoundingClientRect().width,
        ),
      );
      if (widest > frame.clientWidth) {
        setFont((value) => value * ((frame.clientWidth - 2) / widest));
        return;
      }
      setReady(true);
      return;
    }
    // A QCF glyph's baseline and the surrounding line box vary by font and
    // platform. Measure each proposed portion from its own first line, including
    // padding, rather than projecting line bottoms from a nominal font size.
    // The temporary probe is outside React's owned children and never painted.
    const source = [...text.children];
    const probe = text.cloneNode(false) as HTMLDivElement;
    probe.style.position = "absolute";
    probe.inert = true;
    frame.append(probe);
    const bounds = frame.getBoundingClientRect();
    const place = (start: number, end: number) => {
      probe.replaceChildren(...source.slice(start, end).map((node) => node.cloneNode(true)));
    };
    const fits = () => {
      const block = probe.getBoundingClientRect();
      return (
        block.bottom <= bounds.bottom + 0.5 &&
        probe.scrollWidth <= probe.clientWidth + 0.5 &&
        [...probe.querySelectorAll<HTMLElement>("[data-measure-word]")].every((node) => {
          const word = node.getBoundingClientRect();
          return (
            word.left >= bounds.left - 0.5 &&
            word.right <= bounds.right + 0.5 &&
            word.top >= bounds.top - 0.5 &&
            word.bottom <= bounds.bottom + 0.5
          );
        })
      );
    };
    try {
      const next: [number, number][] = [];
      for (let start = 0; start < source.length;) {
        let end = start;
        let candidateSize = 1;
        let upper = start;
        // Grow only around this portion's capacity. Searching the entire
        // remaining surah for every page would repeatedly clone a long suffix.
        while (end < source.length) {
          const candidate = Math.min(source.length, start + candidateSize);
          place(start, candidate);
          if (!fits()) {
            upper = candidate - 1;
            break;
          }
          end = candidate;
          candidateSize *= 2;
        }
        let lower = end + 1;
        // Each word has its own unbroken box, so extending a prefix can only
        // retain its lines or add another. Keep every reviewed word exactly once.
        while (lower <= upper) {
          const candidate = Math.floor((lower + upper) / 2);
          place(start, candidate);
          if (fits()) {
            end = candidate;
            lower = candidate + 1;
          } else upper = candidate - 1;
        }
        if (end === start) {
          // Only a single word that cannot fit may reduce the effective size;
          // ordinary overflow always continues in another portion.
          place(start, start + 1);
          const word = probe.querySelector<HTMLElement>("[data-measure-word]")!.getBoundingClientRect();
          const factor = Math.min(
            1,
            (frame.clientWidth - 2) / Math.max(1, probe.scrollWidth, word.width),
            (frame.clientHeight - 2) / Math.max(1, probe.getBoundingClientRect().height, word.bottom - bounds.top),
          );
          setReady(false);
          setFont((value) => Math.max(1, value * factor * 0.98));
          return;
        }
        next.push([start, end]);
        start = end;
      }
      setPortions(next);
      setReady(true);
    } finally {
      probe.remove();
    }
  }, [font, words, layout, continuous]);
  useEffect(() => {
    const frame = continuous ? inlineRoot.current : viewport.current;
    if (!frame) return;
    const observer = new ResizeObserver(() => setLayout((value) => value + 1));
    observer.observe(frame);
    const fonts = () => setLayout((value) => value + 1);
    document.fonts?.addEventListener("loadingdone", fonts);
    return () => {
      observer.disconnect();
      document.fonts?.removeEventListener("loadingdone", fonts);
    };
  }, [continuous]);
  const restoredAnchor = useRef(false);
  useLayoutEffect(() => {
    if (!continuous || !ready || initialAnchor <= 0 || restoredAnchor.current) return;
    const root = inlineRoot.current;
    const word = root?.querySelectorAll<HTMLElement>(".quran-enlarged-text [data-zoom-word]")[initialAnchor];
    if (root && word) {
      root.scrollTop += word.getBoundingClientRect().top - root.getBoundingClientRect().top;
      restoredAnchor.current = true;
    }
    // An explicit opening anchor is restored once, after source fonts are measured.
  }, [continuous, ready, initialAnchor]);
  const continuation =
    range && range[0] > 0 && words[range[0]]?.verseKey && words[range[0]]?.verseKey === words[range[0] - 1]?.verseKey;
  const hasHeaderNavigation = inline && navigationHost !== undefined;
  const portionControls = (
    <EnlargedReadingToolbar
      hideSize={inline}
      inlineParts={hasHeaderNavigation}
      language={language}
      scale={scale}
      onScale={onScale}
      current={current}
      total={portions.length}
      ready={ready}
      onPrevious={() => {
        onBrowse?.();
        setAnchor(portions[current - 1]![0]);
      }}
      onNext={() => {
        onBrowse?.();
        setAnchor(portions[current + 1]![0]);
      }}
      closeLabel={returnLabel ?? t(language, "quranZoom.returnMushaf")}
    />
  );
  const body = (
    <>
      {!inline && (
        <header className="quran-enlarged-heading">
          <h2 className="text-lg font-bold">{t(language, "quranZoom.title")}</h2>
          {title && <p className="text-sm text-muted-foreground">{title}</p>}
        </header>
      )}
      <p id={hint} className="sr-only">
        {t(
          language,
          continuous
            ? pageNavigation
              ? "quranZoom.scrollPageHint"
              : "quranZoom.scrollHint"
            : pageNavigation
              ? "quranZoom.pageHint"
              : "quranZoom.hint",
        )}
      </p>
      <div className="quran-portion-context sr-only">
        <span className="quran-portion-context-measure" aria-hidden="true">
          {t(language, "quranZoom.continuation")}
        </span>
        <span role="status">{continuation ? t(language, "quranZoom.continuation") : "\u00a0"}</span>
      </div>
      <div
        ref={viewport}
        className="quran-enlarged-viewport"
        style={{
          ...QURAN_TEXT_STYLE,
          fontSize: font,
          lineHeight: Math.max(1.85, ...words.map((word) => (word.inkHeight ?? 0) + 0.15)),
        }}
      >
        <div ref={measure} className="quran-enlarged-measure" aria-hidden="true" dir="rtl" lang="ar">
          {words.map((word, index) => (
            <span key={word.id}>{renderWord(word, index, true)} </span>
          ))}
        </div>
        <div
          className="quran-enlarged-text"
          data-testid="quran-enlarged-text"
          data-layout-ready={ready}
          dir="rtl"
          lang="ar"
          translate="no"
          style={{ visibility: ready ? "visible" : "hidden" }}
        >
          {range &&
            words.slice(range[0], range[1]).map((word, index) => <span key={word.id}>{renderWord(word, index)} </span>)}
        </div>
      </div>
      {continuous
        ? undefined
        : hasHeaderNavigation
          ? navigationHost
            ? createPortal(portionControls, navigationHost)
            : undefined
          : portionControls}
      {!continuous && pageNavigation}
    </>
  );
  if (inline)
    return (
      <>
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Named reading region owns page keys; native Previous/Next buttons provide the same actions. */}
        <div
          ref={inlineRoot}
          className="quran-enlarged-inline"
          role="region"
          aria-label={t(language, "quranZoom.title")}
          aria-describedby={hint}
          aria-keyshortcuts={
            pageNavigation ? "ArrowLeft ArrowRight PageUp PageDown Home End" : "PageUp PageDown Home End"
          }
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard readers can enter the named region and turn fitted portions without moving document focus.
          tabIndex={0}
          data-testid="quran-enlarged-reading"
          data-quran-inline-zoom=""
          data-source-page-navigation={Boolean(pageNavigation)}
          data-continuous={continuous}
          data-interactive="true"
          data-back-dismiss={backDismiss}
          dir={language === "ar" ? "rtl" : "ltr"}
          onKeyDown={(event) => {
            if (event.key !== "Escape") event.stopPropagation();
            if (
              event.defaultPrevented ||
              event.nativeEvent.isComposing ||
              event.altKey ||
              event.ctrlKey ||
              event.metaKey ||
              event.shiftKey
            )
              return;
            if (pageNavigation && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
              event.preventDefault();
              if (event.key === "ArrowLeft") onNextPage?.();
              else onPreviousPage?.();
              return;
            }
            if (event.target !== event.currentTarget) return;
            // Native scrolling owns Up/Down, Page Up/Down and Home/End here.
            if (continuous) return;
            const next = ["PageDown", "ArrowRight"].includes(event.key);
            const previous = ["PageUp", "ArrowLeft"].includes(event.key);
            if (!next && !previous && event.key !== "Home" && event.key !== "End") return;
            event.preventDefault();
            const target =
              event.key === "Home"
                ? portions[0]
                : event.key === "End"
                  ? portions.at(-1)
                  : portions[current + (next ? 1 : -1)];
            if (target) {
              onBrowse?.();
              setAnchor(target[0]);
            }
          }}
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
        >
          {body}
        </div>
        {continuous && pageNavigation}
      </>
    );
  return (
    <Modal
      open
      onClose={onClose}
      title={t(language, "quranZoom.title")}
      language={language}
      direction={language === "ar" ? "rtl" : "ltr"}
      protectedSurface
      returnFocusRef={returnFocusRef}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        returnFocusRef?.current?.focus({ preventScroll: true });
      }}
      testId="quran-enlarged-reading"
      describedById={hint}
      maxWidthClassName="max-w-3xl"
      className="quran-enlarged-dialog"
    >
      {/* Modal presentation is retained for flowing excerpts and listening. */}
      {body}
    </Modal>
  );
}
