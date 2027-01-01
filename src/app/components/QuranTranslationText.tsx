import { memo, useEffect, useLayoutEffect, useRef } from "react";
import type { AppLanguage, TextSizeOption } from "../types";
import type { QuranTranslationVerse } from "../content/quranTranslation";
import "./quran-listening-translation.css";

export const TRANSLATION_FONT_SIZES: Record<TextSizeOption, string> = {
  small: "1.125rem",
  medium: "1.25rem",
  large: "1.5rem",
};

/** Shared English presentation; playback and content loading belong to its caller. */
export const QuranTranslationText = memo(function QuranTranslationText({
  verses,
  activeVerseKey,
  follow,
  pageNumber,
  textSize = "medium",
  variant = "listening",
  label,
  className = "",
  onManualBrowse,
  onSelectVerse,
  referenceLabel,
  language = "en",
}: {
  verses: readonly QuranTranslationVerse[];
  activeVerseKey: string | null;
  follow: boolean;
  pageNumber: number;
  textSize?: TextSizeOption;
  variant?: "listening" | "page";
  label: string;
  className?: string;
  onManualBrowse?: () => void;
  onSelectVerse?: (key: string) => void;
  referenceLabel?: (key: string) => string;
  language?: AppLanguage;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const selectable = Boolean(onSelectVerse);
  const lastStudyReveal = useRef<string | null>(null);
  // Bind before the asynchronously loaded region becomes available to keyboard readers.
  useLayoutEffect(() => {
    const region = viewport.current;
    const pause = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(event.key)) onManualBrowse?.();
    };
    region?.addEventListener("keydown", pause);
    return () => region?.removeEventListener("keydown", pause);
  }, [onManualBrowse]);
  useEffect(() => {
    if (viewport.current) viewport.current.scrollTop = 0;
  }, [pageNumber]);
  // An explicit study selection reveals its verse once. Manual scrolling is
  // subsequently left alone; playback following uses the separate observer below.
  useEffect(() => {
    if (!selectable || !activeVerseKey) return;
    const identity = `${pageNumber}:${activeVerseKey}`;
    if (lastStudyReveal.current === identity) return;
    const region = viewport.current;
    const active = region?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!region || !active) return;
    lastStudyReveal.current = identity;
    if (follow) return;
    const bounds = active.getBoundingClientRect();
    const view = region.getBoundingClientRect();
    if (bounds.top < view.top || bounds.bottom > view.bottom) region.scrollTop += bounds.top - view.top;
  }, [activeVerseKey, follow, pageNumber, selectable, verses]);
  useEffect(() => {
    const region = viewport.current;
    const active = region?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!region || !active || !follow) return;
    const reveal = () => {
      const bounds = active.getBoundingClientRect();
      const view = region.getBoundingClientRect();
      if (region.scrollHeight > region.clientHeight && (bounds.top < view.top || bounds.bottom > view.bottom)) {
        region.scrollTo?.({ top: region.scrollTop + bounds.top - view.top, behavior: "instant" });
      }
    };
    reveal();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(reveal);
    observer?.observe(region);
    return () => observer?.disconnect();
  }, [activeVerseKey, follow, pageNumber, verses, textSize, variant]);
  return (
    <div
      ref={viewport}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Independent native English reading scroll region.
      tabIndex={0}
      role="region"
      aria-label={label}
      dir="ltr"
      lang={language}
      data-translation-variant={variant}
      className={`quran-meaning-text ${className} focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring`}
      style={{ fontSize: TRANSLATION_FONT_SIZES[textSize] }}
      onWheel={onManualBrowse}
      onTouchMove={onManualBrowse}
      onPointerDown={onManualBrowse}
    >
      {verses.map((verse) => (
        <p
          key={verse.verseKey}
          data-translation-verse={verse.verseKey}
          lang="en"
          aria-current={activeVerseKey === verse.verseKey ? "true" : undefined}
        >
          {onSelectVerse ? (
            <button
              type="button"
              className="tafsir-page-reference"
              lang={language}
              aria-label={referenceLabel?.(verse.verseKey) ?? verse.verseKey}
              aria-pressed={activeVerseKey === verse.verseKey}
              onClick={() => onSelectVerse(verse.verseKey)}
            >
              <bdi lang="en" dir="ltr">
                {verse.verseKey.split(":")[1]}
              </bdi>
            </button>
          ) : (
            <span className="audio-translation-marker">{verse.marker}</span>
          )}{" "}
          <span lang="en" dir="ltr" className="quran-meaning-verse-text min-w-0">
            {verse.text}
          </span>
        </p>
      ))}
    </div>
  );
});
