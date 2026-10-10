import { useEffect, useId, useRef, useState } from "react";
import type { QuranTranslationVerse } from "../content/quranTranslation";
import type { TextSizeOption } from "../types";
import { t } from "../i18n";
import { ChevronDown } from "./icons";
import "./quran-listening-translation.css";

export function QuranListeningTranslation({
  verses,
  activeVerseKey,
  follow,
  textSize,
  pageNumber,
}: {
  verses: readonly QuranTranslationVerse[];
  activeVerseKey: string | null;
  follow: boolean;
  textSize: TextSizeOption;
  pageNumber: number;
}) {
  const titleId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const region = viewport.current;
    if (!region || !open) return;
    region.scrollTop = 0;
  }, [pageNumber, open]);
  useEffect(() => {
    const region = viewport.current;
    const active = region?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!region || !active || !follow || !open) return;
    const reveal = () => {
      const bounds = active.getBoundingClientRect();
      const view = region.getBoundingClientRect();
      // Only scroll the English pane when it owns overflow, never the Mushaf viewport.
      if (region.scrollHeight > region.clientHeight && (bounds.top < view.top || bounds.bottom > view.bottom)) {
        region.scrollTo?.({ top: region.scrollTop + bounds.top - view.top, behavior: "instant" });
      }
    };
    reveal();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(reveal);
    observer?.observe(region);
    return () => observer?.disconnect();
  }, [activeVerseKey, follow, open, pageNumber, verses, textSize]);
  return (
    <details
      className="audio-listening-translation"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      data-testid="quran-page-translation"
    >
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 py-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring">
        <ChevronDown size={18} aria-hidden="true" />
        <span id={titleId} className="font-semibold">
          {t("en", "quranListening.translation")}
        </span>
        {verses.length > 0 && (
          <span className="ms-auto text-label text-muted-foreground">
            {verses[0]!.verseKey} &ndash; {verses.at(-1)!.verseKey}
          </span>
        )}
      </summary>
      <div
        ref={viewport}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Independent native English reading scroll region.
        tabIndex={0}
        role="region"
        aria-labelledby={titleId}
        dir="ltr"
        lang="en"
        className="audio-listening-translation-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring/40"
        style={{ fontSize: textSize === "small" ? "1rem" : textSize === "large" ? "1.375rem" : "1.125rem" }}
      >
        {verses.length ? (
          verses.map((verse) => (
            <p
              key={verse.verseKey}
              data-translation-verse={verse.verseKey}
              aria-current={activeVerseKey === verse.verseKey ? "true" : undefined}
            >
              <span className="audio-translation-marker">{verse.marker}</span>
              <span>{verse.text}</span>
            </p>
          ))
        ) : (
          <p>{t("en", "quranListening.translationUnavailable")}</p>
        )}
      </div>
    </details>
  );
}
