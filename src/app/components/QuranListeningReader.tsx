import { ListeningTimingDetails } from "./ListeningTimingDetails";
import { ListeningResumeButton } from "./ListeningResumeButton";
import { AudioOptionToggle } from "./AudioOptionToggle";
import { ListeningReadingPreferences } from "./ListeningReadingPreferences";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { QURAN_TEXT_STYLE } from "../quranTypography";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { AppLanguage, MushafPageTheme, MushafTextScale, TextSizeOption } from "../types";
import type { PlaybackEntry, ResolvedAudioSegment } from "../audio/audioTypes";
import { useReviewedQuranTimingState } from "../hooks/useReviewedListeningTiming";
import { ListeningTimingStatus } from "./ListeningTimingStatus";
import { useQuranPlaybackCue } from "../hooks/useQuranPlaybackCue";
import { useQuranPlaybackPage } from "../hooks/useQuranPlaybackPage";
import { useListeningMushafPage } from "../hooks/useListeningMushafPage";
import { MushafListeningPage } from "./MushafPageViewer";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import { splitMushafPages } from "../content/mushafPages";
import { splitQuranTranslation } from "../content/quranTranslation";
import { QuranListeningTranslation } from "./QuranListeningTranslation";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { BookOpen } from "./icons";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "./ui/dropdown-menu";

const buttonClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-3 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50";

function revealListeningTarget(root: HTMLElement | null, target: HTMLElement | null, alignOpening = false) {
  const enlarged = target?.closest<HTMLElement>(
    '.audio-listening-body[data-listening-magnified="true"] > .audio-listening-arabic',
  );
  const viewport = enlarged ?? root?.closest<HTMLElement>(".audio-expanded-text");
  if (!viewport || !target) return;
  const view = viewport.getBoundingClientRect();
  const bounds = target.getBoundingClientRect();
  const padding = getComputedStyle(viewport);
  const visibleTop = view.top + (parseFloat(padding.scrollPaddingTop) || 0);
  const visibleBottom = view.bottom - (parseFloat(padding.scrollPaddingBottom) || 0);
  if (alignOpening || bounds.top < visibleTop || bounds.bottom > visibleBottom) {
    viewport.scrollTo?.({
      top: Math.max(0, viewport.scrollTop + bounds.top - visibleTop - 8),
      behavior: "instant",
    });
  }
}

export function PagedQuranListeningReader({
  entry,
  segment,
  currentTime,
  language,
  playing = false,
  chromeHidden = false,
  readTime,
  theme = "light",
  textScale = "medium",
  magnification = 100,
  textSize = "medium",
  readingViewHost,
  recoveryHost,
  preferencesHost,
  statusHost,
  wordEmphasisControl,
  readingSizeControl,
}: {
  entry: PlaybackEntry;
  segment: ResolvedAudioSegment | null;
  currentTime: number;
  language: AppLanguage;
  playing?: boolean;
  chromeHidden?: boolean;
  readTime?: () => number;
  theme?: MushafPageTheme;
  textScale?: MushafTextScale;
  magnification?: number;
  textSize?: TextSizeOption;
  readingViewHost?: HTMLElement | null;
  recoveryHost?: HTMLElement | null;
  preferencesHost?: HTMLElement | null;
  statusHost?: HTMLElement | null;
  wordEmphasisControl?: ReactNode;
  readingSizeControl?: ReactNode;
}) {
  const pageControlId = useId();
  const pages = useMemo(() => entry.mushafPages ?? [], [entry.mushafPages]);
  const [manualIndex, setManualIndex] = useState(0);
  const wideTranslation = useMediaQuery("(min-width: 1200px)");
  const compactTranslation = language === "en" && Boolean(entry.translation) && !wideTranslation;
  const [readingPane, setReadingPane] = useState<"arabic" | "english">("arabic");
  const [follow, setFollow] = useState(true);
  const followIntent = useRef(true);
  const [words, setWords] = useState(true);
  const [retry, setRetry] = useState(0);
  const { timing, loading: timingLoading, retry: retryTimings } = useReviewedQuranTimingState(segment);
  const cue = useQuranPlaybackCue(timing, currentTime, playing, readTime);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    followIntent.current = true;
    setFollow(true);
    setManualIndex(0);
  }, [entry.entryId, segment?.variantId]);
  const resolvedPlayingIndex = useQuranPlaybackPage(pages, cue.followVerseKey, cue.followWord);
  const playingIndex =
    Number(cue.followVerseKey?.split(":")[0]) === entry.quranRange?.surah ? resolvedPlayingIndex : -1;
  const index = follow && timing && playingIndex >= 0 ? playingIndex : Math.min(manualIndex, pages.length - 1);
  const page = pages[index]!;
  const visibleIndex = useRef(index);
  visibleIndex.current = index;
  const { result, error } = useListeningMushafPage(page.page, retry);
  const visibleLines = useMemo(
    () =>
      result?.lines.map((line) =>
        line.filter((token) => {
          const [surah, ayah] = token.verseKey.split(":").map(Number);
          const range = entry.quranRange;
          return !range || (surah === range.surah && ayah! >= range.ayahStart && ayah! <= range.ayahEnd);
        }),
      ),
    [result, entry.quranRange],
  );
  const fallbackPages = useMemo(() => splitMushafPages(entry.arabicText ?? "", pages), [entry.arabicText, pages]);
  const translation = useMemo(
    () => splitQuranTranslation(entry.translation ?? "", entry.quranRange),
    [entry.translation, entry.quranRange],
  );
  const visibleTranslation = useMemo(() => {
    const visibleKeys = result ? new Set(result.lines.flat().map((word) => word.verseKey)) : null;
    return translation.filter((verse) => {
      if (visibleKeys) return visibleKeys.has(verse.verseKey);
      const number = Number(verse.verseKey.split(":")[1]);
      return number >= page.startAyah && number <= page.endAyah;
    });
  }, [translation, result, page.startAyah, page.endAyah]);
  const hasWords =
    !error && Boolean(timing?.wordOccurrences?.length || timing?.verses.some((verse) => verse.words?.length));
  const inCueGap = cue.followVerseKey !== null && (!cue.verseKey || (words && cue.verseHasWords && !cue.word));
  const browse = (next: number) => {
    followIntent.current = false;
    setFollow(false);
    setManualIndex(next);
  };
  useEffect(() => {
    if (!follow || !result || inCueGap) return;
    const cueTarget =
      root.current?.querySelector<HTMLElement>('[data-playback-word="true"]') ??
      root.current?.querySelector<HTMLElement>("[data-playback-verse]");
    const heading = root.current?.querySelector<HTMLElement>(`[data-mushaf-surah-number="${entry.quranRange?.surah}"]`);
    const firstWord =
      root.current?.querySelector<HTMLElement>(
        `[data-listening-verse="${entry.quranRange?.surah}:${entry.quranRange?.ayahStart}"]`,
      ) ?? root.current?.querySelector<HTMLElement>("[data-listening-verse]");
    if (!root.current || !(cueTarget ?? heading ?? firstWord)) return;
    const viewport = root.current.closest<HTMLElement>(".audio-expanded-text");
    const reveal = () => {
      const openingFits =
        heading && firstWord && viewport
          ? firstWord.getBoundingClientRect().bottom - heading.getBoundingClientRect().top <= viewport.clientHeight - 16
          : true;
      revealListeningTarget(
        root.current,
        cueTarget ?? (openingFits ? (heading ?? firstWord) : firstWord) ?? null,
        !cueTarget,
      );
    };
    reveal();
    // Text resizing and page fitting can move a stationary playback cue.
    // Observe geometry only while following, leaving manual browsing alone.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(reveal);
    });
    observer.observe(root.current);
    const target = cueTarget ?? firstWord ?? heading;
    if (target) observer.observe(target);
    const pageFrame = target?.closest(".mushaf-page-frame");
    if (pageFrame) observer.observe(pageFrame);
    if (viewport) observer.observe(viewport);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [
    follow,
    chromeHidden,
    result,
    inCueGap,
    cue.verseKey,
    cue.word?.position,
    magnification,
    entry.quranRange?.surah,
    entry.quranRange?.ayahStart,
  ]);
  useEffect(() => {
    const viewport = root.current?.closest<HTMLElement>(".audio-expanded-text") ?? root.current;
    const pauseFollowing = () => {
      if (followIntent.current) {
        followIntent.current = false;
        setFollow(false);
        setManualIndex(visibleIndex.current);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (
        !followIntent.current ||
        event.defaultPrevented ||
        (event.target instanceof Element && event.target.closest("button, input, select, textarea, [role=slider]"))
      )
        return;
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(event.key)) {
        pauseFollowing();
      }
    };
    viewport?.addEventListener("keydown", handleKey);
    viewport?.addEventListener("wheel", pauseFollowing, { passive: true });
    viewport?.addEventListener("touchmove", pauseFollowing, { passive: true });
    return () => {
      viewport?.removeEventListener("keydown", handleKey);
      viewport?.removeEventListener("wheel", pauseFollowing);
      viewport?.removeEventListener("touchmove", pauseFollowing);
    };
  }, [follow, index]);
  const controls = (
    <div
      data-listening-controls=""
      className="flex min-w-0 flex-wrap items-center justify-between gap-2"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <span id={pageControlId} className="text-sm font-semibold">
        {t(language, "quranListening.browsePage")}
      </span>
      <Select
        value={String(index)}
        onValueChange={(value) => browse(Number(value))}
        dir={language === "ar" ? "rtl" : "ltr"}
      >
        <SelectTrigger aria-labelledby={pageControlId} className="audio-reading-page-select">
          <SelectValue />
        </SelectTrigger>
        <SelectContent data-audio-options-child="" className="audio-option-list">
          {pages.map((item, pageIndex) => (
            <SelectItem key={item.page} value={String(pageIndex)}>
              {formatNumerals(item.page, language)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
  const preferences = (
    <div data-testid="quran-listening-preferences" dir={language === "ar" ? "rtl" : "ltr"}>
      <ListeningReadingPreferences
        language={language}
        tracking={
          <>
            {!timing && <p className="audio-reading-hint">{t(language, "quranListening.unavailable")}</p>}
            {timing && (
              <AudioOptionToggle
                label={t(language, "quranListening.follow")}
                hint={t(language, "audioPlayer.followRecitationHint")}
                checked={follow && !error}
                disabled={error}
                onChange={() => {
                  setManualIndex(visibleIndex.current);
                  followIntent.current = !followIntent.current;
                  setFollow(followIntent.current);
                }}
              />
            )}
            {hasWords && (
              <AudioOptionToggle
                label={t(language, "quranListening.words")}
                hint={t(language, "audioPlayer.highlightWordsHint")}
                checked={words}
                onChange={() => setWords((value) => !value)}
              />
            )}
          </>
        }
        emphasis={wordEmphasisControl}
        navigation={
          <>
            {controls}
            <p className="audio-reading-hint">{t(language, "quranListening.browseHint")}</p>
          </>
        }
        size={readingSizeControl}
        details={
          <ListeningTimingDetails
            language={language}
            available={Boolean(timing)}
            loading={timingLoading}
            estimated={timing?.reviewStatus === "owner-preview"}
            onRetry={segment ? retryTimings : undefined}
          />
        }
      />
    </div>
  );
  const resume =
    timing && !follow && !error ? (
      <ListeningResumeButton
        language={language}
        onResume={() => {
          followIntent.current = true;
          setFollow(true);
          root.current?.closest<HTMLElement>(".audio-expanded-text")?.focus({ preventScroll: true });
        }}
      />
    ) : null;
  return (
    <section
      ref={root}
      className="audio-paged-reading relative w-full"
      data-compact-translation={compactTranslation || undefined}
      data-reading-pane={compactTranslation ? readingPane : undefined}
      aria-label={t(language, "quranListening.reader")}
    >
      {statusHost &&
        createPortal(
          <ListeningTimingStatus timing={timing} loading={timingLoading} following={follow} language={language} />,
          statusHost,
        )}
      {preferencesHost
        ? createPortal(preferences, preferencesHost)
        : preferencesHost === undefined
          ? preferences
          : null}
      {recoveryHost ? createPortal(<>{resume}</>, recoveryHost) : <>{resume}</>}
      {compactTranslation &&
        readingViewHost &&
        createPortal(
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={t(language, "quranListening.readingView")}
                title={t(language, "quranListening.readingView")}
                className="audio-named-action audio-chrome-btn focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <BookOpen size={18} aria-hidden="true" />
                <span>{t(language, "quranListening.readingView")}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              data-audio-options-child=""
              align="start"
              aria-label={t(language, "quranListening.readingView")}
            >
              <DropdownMenuRadioGroup
                value={readingPane}
                onValueChange={(value) => setReadingPane(value === "english" ? "english" : "arabic")}
              >
                <DropdownMenuRadioItem value="arabic">{t(language, "quranListening.arabicPage")}</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="english">
                  {t(language, "quranListening.englishPage")}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>,
          readingViewHost,
        )}
      <div className="audio-listening-body min-w-0" data-listening-magnified={magnification > 100}>
        <div
          className="audio-listening-arabic min-w-0"
          dir="ltr"
          hidden={compactTranslation && readingPane === "english"}
        >
          {error ? (
            <>
              <div role="status" className="text-center">
                <p>{t(language, "quranListening.pageError")}</p>
                <button type="button" className={buttonClass} onClick={() => setRetry((value) => value + 1)}>
                  {t(language, "audioPlayer.retry")}
                </button>
              </div>
              <p
                data-testid="audio-quran-fallback-text"
                className={`theme-${theme} rounded-lg bg-background p-3 text-center text-foreground`}
                dir="rtl"
                lang="ar"
                style={{
                  ...QURAN_TEXT_STYLE,
                  fontSize: `calc(${textScale === "small" ? "1.25rem" : textScale === "large" ? "1.75rem" : "1.5rem"} * ${magnification / 100})`,
                }}
              >
                {fallbackPages[index]?.text ?? entry.arabicText}
              </p>
            </>
          ) : !result ? (
            <p role="status" className="text-center">
              {t(language, "quranListening.loading")}
            </p>
          ) : (
            <MushafListeningPage
              showZoomControl={false}
              onlySurah={entry.quranRange?.surah}
              following={follow}
              onManualBrowse={() => {
                followIntent.current = false;
                setFollow(false);
                setManualIndex(index);
              }}
              theme={theme}
              textScale={textScale}
              magnification={magnification}
              lines={visibleLines!}
              pageNumber={page.page}
              language={language}
              useQcfGlyphs={result.qcf}
              highlightedVerseKey={cue.verseKey}
              highlightedWord={words ? cue.word : null}
            />
          )}
        </div>
        {entry.translation && language === "en" && (
          <QuranListeningTranslation
            pane={compactTranslation}
            hidden={compactTranslation && readingPane !== "english"}
            verses={visibleTranslation}
            activeVerseKey={cue.verseKey}
            follow={follow}
            textSize={textSize}
            pageNumber={page.page}
            onManualBrowse={() => {
              if (followIntent.current) {
                followIntent.current = false;
                setManualIndex(visibleIndex.current);
                setFollow(false);
              }
            }}
          />
        )}
      </div>
    </section>
  );
}

export type QuranListeningReaderProps = Parameters<typeof PagedQuranListeningReader>[0];
export default function QuranListeningReader(props: QuranListeningReaderProps) {
  return <PagedQuranListeningReader {...props} />;
}
