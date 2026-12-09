import { QURAN_TEXT_STYLE } from "../quranTypography";
import { lazy, Suspense, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Bookmark, BookOpen, Check, Copy, Share2, Translate } from "./icons";
import { ResponsiveSheet, SheetHeader } from "./ResponsiveSheet";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { getSurahDisplayName } from "../content/surahInfo";
import { formatNumerals } from "../formatting";
import { reportError } from "../../lib/observability";
import { getAyahWordMeanings, loadSurahWordMeanings, type QuranWordMeaning } from "../content/quranWordMeanings";
import { loadAyahEnglishTranslation } from "../content/quranTranslations";
import type { AyahShareOptions } from "./AyahShareStudio";
import { AyahMushafText } from "./AyahMushafText";
import { studyText } from "../i18n/mushafStudy";
import type { MushafStudyMode } from "../hooks/useMushafStudy";

type Feedback = { message: string; error: boolean } | null;
const AyahTafsir = lazy(() => import("./AyahTafsir"));
const AyahTajweedStudy = lazy(() => import("./AyahTajweedStudy"));
const AyahShareStudio = lazy(() => import("./AyahShareStudio"));

export function AyahInteractionSheet({
  sourceWords,
  initialAction = "details",
  isOpen,
  onClose,
  verseKey,
  text,
  pageNumber,
  language,
  isBookmarked,
  onBookmark,
  onNavigateAyah,
  onStudy,
}: {
  sourceWords?: { position: number; text: string }[];
  initialAction?: "details" | "share";
  isOpen: boolean;
  onClose: () => void;
  verseKey: string | null;
  text: string | null;
  pageNumber?: number;
  language: AppLanguage;
  isBookmarked: boolean;
  onBookmark?: () => void;
  onNavigateAyah?: (verseKey: string, pageNumber: number) => void;
  onStudy?: (mode: MushafStudyMode, verseKey: string, pageNumber: number) => void;
}) {
  const descriptionId = useId();
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [loadedMeanings, setLoadedMeanings] = useState<{ verseKey: string; items: QuranWordMeaning[] } | null>(null);
  const meanings = loadedMeanings?.verseKey === verseKey ? loadedMeanings.items : [];
  const [loadedTranslation, setLoadedTranslation] = useState<{ verseKey: string; text: string | null } | null>(null);
  const translation = loadedTranslation?.verseKey === verseKey ? loadedTranslation.text : null;
  const [imageShare, setImageShare] = useState(false);
  const [shareOptions, setShareOptions] = useState<AyahShareOptions>({
    format: "portrait",
    includeTranslation: false,
    includeMeanings: false,
  });
  const imageTrigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => setImageShare(isOpen && initialAction === "share"), [verseKey, isOpen, initialAction]);

  useEffect(() => {
    if (!isOpen || !verseKey) {
      setLoadedMeanings(null);
      setLoadedTranslation(null);
      return;
    }
    const [surah] = verseKey.split(":");
    if (!surah) return;

    let cancelled = false;
    void loadAyahEnglishTranslation(verseKey).then((text) => {
      if (!cancelled) setLoadedTranslation({ verseKey, text });
    });
    void loadSurahWordMeanings(surah).then(() => {
      if (!cancelled) {
        setLoadedMeanings({ verseKey, items: getAyahWordMeanings(verseKey) });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, verseKey]);

  useEffect(() => {
    setCopied(false);
    setFeedback(null);
  }, [isOpen, verseKey]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2_000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = useCallback(async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(translation ? `${text}\n\n${translation}\n— Saheeh International` : text);
      setCopied(true);
      setFeedback({ message: t(language, "reader.ayahCopied"), error: false });
    } catch (error) {
      reportError(error, "mushaf-ayah-copy");
      setFeedback({ message: t(language, "reader.copyError"), error: true });
    }
  }, [language, text, translation]);

  const handleShare = useCallback(async () => {
    if (!verseKey || !text) return;
    const [surah, ayah] = verseKey.split(":");
    const surahName = getSurahDisplayName(Number(surah), language);
    const ayahLabel = t(language, "reader.ayahLabel", { ayah: formatNumerals(Number(ayah), language) });
    const content = translation ? `${text}\n\n${translation}\n— Saheeh International` : text;
    const shareText = `${content}\n\n[${surahName} · ${ayahLabel}]`;

    try {
      if (navigator.share) {
        await navigator.share({ text: shareText });
        setFeedback({ message: t(language, "reader.ayahShared"), error: false });
      } else {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setFeedback({ message: t(language, "reader.ayahCopied"), error: false });
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setFeedback({ message: t(language, "reader.shareCancelled"), error: false });
        return;
      }
      reportError(error, "mushaf-ayah-share");
      setFeedback({ message: t(language, "reader.shareError"), error: true });
    }
  }, [language, text, translation, verseKey]);

  let headerTitle = "";
  if (verseKey) {
    const [surah, ayah] = verseKey.split(":");
    headerTitle = `${getSurahDisplayName(Number(surah), language)} · ${t(language, "reader.ayahLabel", {
      ayah: formatNumerals(Number(ayah), language),
    })}`;
  }

  const actionClass =
    "ayah-action flex min-h-11 w-full min-w-0 items-center rounded-xl transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-wait disabled:opacity-55";

  return (
    <ResponsiveSheet
      open={isOpen}
      onClose={onClose}
      title={
        imageShare ? t(language, "reader.ayahCardTitle") : headerTitle || t(language, "reader.interactionSheetAria")
      }
      direction={language === "ar" ? "rtl" : "ltr"}
      describedById={imageShare ? undefined : descriptionId}
      testId="ayah-interaction-sheet"
      showCloseButton={false}
      focusOnOpen
      maxWidthClassName={imageShare ? "max-w-[52rem]" : undefined}
      dialogClassName={imageShare ? "sharing-studio-dialog" : undefined}
      drawerClassName={imageShare ? "sharing-studio-dialog" : undefined}
    >
      <div
        className={`flex min-h-0 flex-1 flex-col ${imageShare ? "overflow-hidden" : "overflow-y-auto overscroll-contain pb-6"}`}
        data-vaul-no-drag
      >
        {!imageShare && (
          <SheetHeader
            title={headerTitle || t(language, "reader.interactionSheetAria")}
            icon={<BookOpen size={20} aria-hidden="true" />}
            onClose={onClose}
            language={language}
            direction={language === "ar" ? "rtl" : "ltr"}
            descriptionId={descriptionId}
            description={t(language, "reader.interactionSheetAria")}
          />
        )}
        {imageShare && (!verseKey || !text) ? (
          <>
            <SheetHeader
              title={t(language, "reader.ayahCardTitle")}
              subtitle={headerTitle}
              onClose={onClose}
              language={language}
            />
            <p role="status" className="p-5">
              {t(language, "reader.shareCardGenerating")}
            </p>
          </>
        ) : imageShare && verseKey && text ? (
          <Suspense
            fallback={
              <>
                <SheetHeader
                  title={t(language, "reader.ayahCardTitle")}
                  subtitle={headerTitle}
                  onClose={onClose}
                  language={language}
                />
                <p role="status" className="p-5">
                  {t(language, "reader.shareCardGenerating")}
                </p>
              </>
            }
          >
            <AyahShareStudio
              verseKey={verseKey}
              text={text}
              pageNumber={pageNumber}
              title={headerTitle}
              meanings={meanings}
              language={language}
              onClose={onClose}
              options={shareOptions}
              onOptionsChange={setShareOptions}
              onBack={() => {
                setImageShare(false);
                window.setTimeout(() => imageTrigger.current?.focus(), 0);
              }}
            />
          </Suspense>
        ) : (
          <>
            <div
              className="ayah-actions-region px-5 py-3"
              data-testid="ayah-sheet-actions"
              role="group"
              aria-label={t(language, "reader.ayahActionsLabel")}
            >
              <div className="ayah-action-grid">
                <button
                  ref={imageTrigger}
                  aria-label={t(language, "reader.shareAyahImageLabel")}
                  type="button"
                  onClick={() => setImageShare(true)}
                  className={`${actionClass} shadow-xs hover:opacity-95 active:scale-[0.99]`}
                  style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
                  disabled={!text}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center text-primary-foreground">
                    <Share2 size={18} aria-hidden="true" />
                  </span>
                  <span data-action-label className="ayah-action-label-full font-semibold">
                    {t(language, "reader.shareAyahImageShort")}
                  </span>
                  <span data-action-label className="ayah-action-label-compact font-semibold">
                    {t(language, "reader.shareAyahImageCompact")}
                  </span>
                </button>

                <button
                  type="button"
                  aria-label={t(language, "reader.shareAyahTextLabel")}
                  onClick={() => void handleShare()}
                  className={actionClass}
                  disabled={!text}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center text-foreground">
                    <Share2 size={18} aria-hidden="true" />
                  </span>
                  <span data-action-label className="ayah-action-label-full font-semibold">
                    {t(language, "reader.shareAyahTextShort")}
                  </span>
                  <span data-action-label className="ayah-action-label-compact font-semibold">
                    {t(language, "reader.shareAyahTextCompact")}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!onBookmark}
                  aria-pressed={isBookmarked}
                  aria-label={t(language, isBookmarked ? "reader.savedAyahActionLabel" : "reader.saveAyahActionLabel")}
                  onClick={() => {
                    if (!onBookmark) return;
                    onBookmark();
                    setFeedback({
                      message: t(language, isBookmarked ? "reader.ayahBookmarkRemoved" : "reader.ayahBookmarkSaved"),
                      error: false,
                    });
                  }}
                  className={actionClass}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center text-foreground">
                    <Bookmark
                      size={18}
                      className={isBookmarked ? "fill-primary text-primary" : ""}
                      aria-hidden="true"
                    />
                  </span>
                  <span data-action-label className="font-semibold">
                    {t(language, isBookmarked ? "reader.savedAyahShort" : "reader.saveAyahShort")}
                  </span>
                </button>

                <button
                  type="button"
                  aria-label={t(language, "reader.copyAyah")}
                  onClick={() => void handleCopy()}
                  className={actionClass}
                  disabled={!text}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center text-foreground">
                    {copied ? (
                      <Check size={18} className="text-primary" aria-hidden="true" />
                    ) : (
                      <Copy size={18} aria-hidden="true" />
                    )}
                  </span>
                  <span data-action-label className="font-semibold">
                    {t(language, "reader.copyAyahShort")}
                  </span>
                </button>
              </div>
            </div>

            {onStudy && verseKey && pageNumber && (
              <div className="flex flex-wrap gap-2 px-5">
                {(["translation", "tafsir"] as const).map((mode) => (
                  <button
                    type="button"
                    key={mode}
                    className="min-h-11 rounded-lg px-3 underline focus-visible:ring-[3px] focus-visible:ring-ring"
                    onClick={() => onStudy(mode, verseKey, pageNumber)}
                  >
                    {studyText(language, mode === "tafsir" ? "openTafsir" : "openTranslation")}
                  </button>
                ))}
              </div>
            )}
            <div className="pt-2" />

            <div className="mx-5 mb-3 border-b border-border/60 py-4">
              {text ? (
                <p
                  className="zikr-text text-center text-xl sm:text-2xl leading-loose font-normal text-foreground"
                  lang="ar"
                  dir="rtl"
                  data-testid="ayah-sheet-text"
                  style={QURAN_TEXT_STYLE}
                >
                  <AyahMushafText text={text} verseKey={verseKey!} pageNumber={pageNumber} language={language} />
                </p>
              ) : (
                <p className="text-center text-sm font-semibold text-muted-foreground" role="status">
                  {t(language, "reader.loadingAyah")}
                </p>
              )}
            </div>

            {isOpen && verseKey && pageNumber && (
              <Suspense fallback={null}>
                <AyahTajweedStudy
                  verseKey={verseKey}
                  pageNumber={pageNumber}
                  language={language}
                  sourceWords={sourceWords}
                />
              </Suspense>
            )}

            {isOpen && verseKey && (
              <Suspense fallback={null}>
                <AyahTafsir
                  verseKey={verseKey}
                  pageNumber={pageNumber}
                  language={language}
                  onNavigate={onNavigateAyah}
                />
              </Suspense>
            )}

            {translation && (
              <div
                className="mx-5 mb-3 border-b border-border/60 py-4 text-start"
                dir="ltr"
                lang="en"
                data-testid="ayah-sheet-translation-container"
              >
                <div
                  className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"
                  lang={language}
                  dir={language === "ar" ? "rtl" : "ltr"}
                >
                  <Translate size={14} className="text-primary shrink-0" aria-hidden="true" />
                  <span>{t(language, "quranListening.translation")} · Saheeh International</span>
                </div>
                <p
                  className="text-sm sm:text-base leading-relaxed text-foreground"
                  data-testid="ayah-sheet-translation"
                >
                  {translation}
                </p>
              </div>
            )}
            {meanings.length > 0 && (
              <div className="mx-5 mb-3 border-b border-border/60 py-4" data-testid="ayah-meanings-container">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-primary">
                  <BookOpen size={14} className="shrink-0" aria-hidden="true" />
                  <h4>{t(language, "reader.wordMeaningsTitle")}</h4>
                </div>
                <div className="space-y-2 pe-1" lang="ar" dir="rtl">
                  {meanings.map((m) => (
                    <div key={m.id} className="text-sm leading-relaxed flex items-baseline gap-2">
                      <span className="font-bold text-foreground shrink-0">{m.word}:</span>
                      <span className="text-muted-foreground">{m.explanationArabic}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {feedback && (
              <p
                className={`mx-5 mt-3 rounded-xl p-3 text-center text-sm font-semibold border ${
                  feedback.error
                    ? "bg-destructive/10 text-destructive border-destructive/20"
                    : "bg-primary/10 text-primary border-primary/20"
                }`}
                role={feedback.error ? "alert" : "status"}
              >
                {feedback.message}
              </p>
            )}
          </>
        )}
      </div>
    </ResponsiveSheet>
  );
}
