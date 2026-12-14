import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { AudioController } from "../audio/AudioProvider";
import type { AppLanguage } from "../types";
import { normalizeSearchText } from "../content/searchNormalization";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";

/** Queue content shares the player's one protected panel. Search stays outside
 * the scrolling list and playback selection preserves pause in the controller. */
export function ListeningQueueContent({
  controller,
  language,
  onSelect,
  active = true,
}: {
  controller: AudioController;
  language: AppLanguage;
  onSelect: () => void;
  active?: boolean;
}) {
  const [query, setQuery] = useState("");
  const current = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const navigation = controller.surahNavigation;
  const selected = navigation?.index ?? controller.state.entryIndex;
  const tracks = useMemo(
    () =>
      navigation?.tracks.map((item) => ({ titleArabic: item.nameArabic, titleEnglish: item.nameEnglish })) ??
      controller.state.plan?.entries ??
      [],
    [navigation?.tracks, controller.state.plan],
  );
  const filtered = tracks.flatMap((track, index) =>
    !query.trim() ||
    normalizeSearchText(`${track.titleArabic} ${track.titleEnglish} ${index + 1}`).includes(normalizeSearchText(query))
      ? [{ track, index }]
      : [],
  );
  useLayoutEffect(() => {
    if (!active || query.trim() || !current.current || !list.current) return;
    const button = current.current;
    const queue = list.current;
    const reveal = () => {
      const item = button.getBoundingClientRect();
      const viewport = queue.getBoundingClientRect();
      // Scroll only this list: opening a hidden tab must not move the player or
      // reading canvas, and clearing a search must not move keyboard focus.
      if (item.top < viewport.top || item.height > viewport.height) queue.scrollTop += item.top - viewport.top;
      else if (item.bottom > viewport.bottom) queue.scrollTop += item.bottom - viewport.bottom;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(queue);
    return () => observer.disconnect();
  }, [active, query, selected]);
  return (
    <>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label={t(language, "audioPlayer.searchTracks")}
        placeholder={t(language, "audioPlayer.searchTracks")}
        className="audio-queue-search min-h-11 rounded-xl border border-border bg-background px-3 text-sm"
      />
      <ol ref={list} className="audio-unified-queue" data-testid="audio-queue-sheet">
        {filtered.map(({ track, index }) => (
          <li key={index}>
            <button
              type="button"
              ref={index === selected ? current : undefined}
              aria-current={index === selected ? "true" : undefined}
              className="audio-queue-item"
              onClick={() => {
                const accepted = navigation ? navigation.select(index) : controller.selectEntry(index);
                if (accepted) onSelect();
              }}
            >
              <span className="tabular-nums">{formatNumerals(index + 1, language)}</span>
              <span>
                {language === "ar" ? track.titleArabic : track.titleEnglish}
                {index === selected && (
                  <span className="block text-xs text-muted-foreground">{t(language, "listening.current")}</span>
                )}
              </span>
            </button>
          </li>
        ))}
        {!filtered.length && (
          <li role="status" className="p-3 text-sm">
            {t(language, "mushaf.noResultsFound")}
          </li>
        )}
      </ol>
    </>
  );
}
