import { ScrollEdgeViewport } from "./ScrollEdgeViewport";
import { getImageCaption } from "../share/shareCaption";
import {
  ShareAppearancePicker,
  ShareDesignPicker,
  ShareFormatBar,
  ShareFormatSelect,
  ShareMultiSaveMode,
} from "./ShareFormatSelect";
import { SharingArrow } from "./SharingSteps";
import { ToggleTrack } from "./ToggleTrack";
import { QURAN_TEXT_STYLE } from "../quranTypography";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { AppLanguage } from "../types";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import { loadAyahEnglishTranslation } from "../content/quranTranslations";
import { QURAN_WORD_MEANING_SOURCE, type QuranWordMeaning } from "../content/quranWordMeanings";
import { generateAyahCards, type AyahCardInput } from "../share/ayahShareCard";
import { ShareFitError, defaultShareDesign, type ShareAppearance, type ShareDesign } from "../share/shareLayout";
import {
  canCopyImage,
  canShareMultipleFiles,
  copyImageToClipboard,
  saveFile,
  shareMultipleFiles,
} from "../share/shareDispatcher";
import { createShareArchive } from "../share/shareArchive";
import { reportError } from "../../lib/observability";
import { Button } from "./ui/button";
import { Copy, Download, ExternalLink, Share2, SlidersHorizontal, X, Maximize, Minimize } from "./icons";
import "./ayah-share-studio.css";
import { AyahMushafText } from "./AyahMushafText";

export interface AyahShareOptions {
  format: AyahCardInput["format"];
  appearance?: ShareAppearance;
  design?: ShareDesign;
  includeTranslation: boolean;
  includeMeanings: boolean;
  textScale?: number;
  fitAyah?: boolean;
}
export default function AyahShareStudio({
  verseKey,
  text,
  pageNumber,
  title,
  meanings,
  language,
  onBack,
  onClose,
  options = { format: "portrait", includeTranslation: false, includeMeanings: false },
  onOptionsChange,
}: {
  verseKey: string;
  text: string;
  pageNumber?: number;
  title: string;
  meanings: QuranWordMeaning[];
  language: AppLanguage;
  onBack: () => void;
  onClose: () => void;
  options?: AyahShareOptions;
  onOptionsChange?: (options: AyahShareOptions) => void;
}) {
  const [view, setView] = useState<"quick" | "customize">("quick");
  const [inspect, setInspect] = useState(false);
  const [includeCaption, setIncludeCaption] = useState(false);
  const [multiSaveMode, setMultiSaveMode] = useState<"zip" | "individual">("zip");
  const [manualCopyKind, setManualCopyKind] = useState<"text" | "link" | null>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const captionLabelId = useId();
  const captionNoteId = useId();
  const customizeButtonRef = useRef<HTMLButtonElement>(null);
  const manualCopyField = useRef<HTMLTextAreaElement>(null);
  const changeView = (next: "quick" | "customize") => {
    setView(next);
    setInspect(false);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    if (surface.current) surface.current.scrollTop = 0;
    requestAnimationFrame(() => {
      if (next === "quick") customizeButtonRef.current?.focus({ preventScroll: true });
      else stepHeading.current?.focus({ preventScroll: true });
    });
  };
  const [selection, setSelection] = useState(options);
  const {
    format,
    appearance = "ivory",
    design = defaultShareDesign(appearance),
    includeTranslation,
    includeMeanings,
    textScale = 1,
    fitAyah = true,
  } = selection;
  const update = (patch: Partial<AyahShareOptions>) => {
    const next = { ...selection, ...patch };
    setSelection(next);
    onOptionsChange?.(next);
  };
  const [translation, setTranslation] = useState<string | null>(null);
  const [translationLoaded, setTranslationLoaded] = useState(false);
  const [translationRetry, setTranslationRetry] = useState(0);
  const [generationRetry, setGenerationRetry] = useState(0);
  const [pages, setPages] = useState<Awaited<ReturnType<typeof generateAyahCards>>>([]);
  const [renderedInput, setRenderedInput] = useState<AyahCardInput | null>(null);
  const [active, setActive] = useState(0);
  const [generating, setGenerating] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [generationFailed, setGenerationFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const pointerPressing = useRef(false);
  const [scrollWholeDialog, setScrollWholeDialog] = useState(false);
  const previousPages = useRef(pages);
  useEffect(() => heading.current?.focus(), []);
  useLayoutEffect(() => {
    if (pointerPressing.current) return;
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && focused !== heading.current && surface.current?.contains(focused)) {
      focused.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }
  }, [scrollWholeDialog]);
  useEffect(() => {
    const root = surface.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const header = root.querySelector<HTMLElement>(".ayah-share-header");
    const footer = root.querySelector<HTMLElement>(".ayah-share-footer");
    const body = root.querySelector<HTMLElement>(".ayah-share-body");
    if (!header || !footer || !body) return;
    let frame: number | undefined;
    const observer = new ResizeObserver(() => {
      // Enlarged text can consume a tall viewport too; preserve one reachable scroll surface.
      setScrollWholeDialog(header.offsetHeight + footer.offsetHeight + 120 > root.clientHeight);
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (pointerPressing.current) return;
        // Font/content reflow can move a focused control after the initial focus scroll, particularly in WebKit.
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && focused !== heading.current && root.contains(focused)) {
          focused.scrollIntoView?.({ block: "nearest", inline: "nearest" });
        }
      });
    });
    [root, header, body, footer].forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    let cancelled = false;
    setTranslationLoaded(false);
    setTranslation(null);
    void loadAyahEnglishTranslation(verseKey)
      .catch((cause) => {
        reportError(cause, "ayah-card-translation");
        return null;
      })
      .then((value) => {
        if (!cancelled) {
          setTranslation(value);
          setTranslationLoaded(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [verseKey, translationRetry]);
  const input = useMemo<AyahCardInput>(
    () => ({
      verseKey,
      language,
      pageNumber,
      text,
      title,
      format,
      appearance,
      design,
      textScale,
      fitAyah,
      continuation: t(language, "reader.ayahCardPart"),
      translation:
        includeTranslation && translation
          ? {
              text: translation,
              label: t(language, "shareStudio.englishTranslationHeading"),
              attribution: "Saheeh International",
            }
          : undefined,
      meanings:
        includeMeanings && meanings.length
          ? {
              text: meanings.map((meaning) => `${meaning.word}: ${meaning.explanationArabic}`).join("\n"),
              label: `${t("ar", "reader.wordMeaningsTitle")} · ${QURAN_WORD_MEANING_SOURCE.nameArabic}`,
              entries: meanings,
              sourceLabel: t("ar", "shareStudio.wordMeaningsSource"),
            }
          : undefined,
    }),
    [
      verseKey,
      pageNumber,
      text,
      title,
      format,
      textScale,
      fitAyah,
      language,
      includeTranslation,
      translation,
      includeMeanings,
      meanings,
      appearance,
      design,
    ],
  );
  const completeText = [
    title,
    text,
    input.translation?.label,
    input.translation?.text,
    input.translation?.attribution,
    input.meanings?.label,
    input.meanings?.text,
  ]
    .filter(Boolean)
    .join("\n\n");
  useEffect(() => {
    const controller = new AbortController();
    setGenerating(true);
    setStatus("");
    setError(false);
    setGenerationFailed(false);
    // Coalesce quick choices; retain the last preview, but never export it as current.
    const timer = window.setTimeout(() => {
      void generateAyahCards(input, controller.signal)
        .then((result) => {
          if (controller.signal.aborted) {
            result.forEach((page) => URL.revokeObjectURL(page.url));
            return;
          }
          previousPages.current.forEach((page) => URL.revokeObjectURL(page.url));
          previousPages.current = result;
          setPages(result);
          setRenderedInput(input);
          setActive((value) => Math.max(0, Math.min(value, result.length - 1)));
          setGenerating(false);
        })
        .catch((cause) => {
          if (!controller.signal.aborted) {
            reportError(cause, "ayah-card-generation");
            setGenerating(false);
            setError(true);
            setGenerationFailed(true);
            setStatus(t(language, cause instanceof ShareFitError ? "shareStudio.fitError" : "reader.shareCardError"));
          }
        });
    }, 100);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [input, language, generationRetry]);
  useEffect(() => () => previousPages.current.forEach((page) => URL.revokeObjectURL(page.url)), []);
  useEffect(() => {
    if (manualCopyKind) {
      manualCopyField.current?.focus();
      manualCopyField.current?.select();
    }
  }, [manualCopyKind]);
  const ready =
    pages.length > 0 &&
    renderedInput === input &&
    !generating &&
    !busy &&
    !generationFailed &&
    (!includeTranslation || Boolean(translation));
  const files = pages.map((page) => page.file);
  const readingLink = /^\d+:\d+$/u.test(verseKey) ? `https://quran.com/${verseKey.replace(":", "/")}` : undefined;
  const captionText = getImageCaption([completeText, readingLink].filter(Boolean).join("\n\n"));
  const nativeShare = pages.length > 0 && canShareMultipleFiles(files);
  const copyAsImage = pages.length === 1 && canCopyImage();
  const canCopyText = typeof navigator.clipboard?.writeText === "function";
  const share = async () => {
    if (!ready || !nativeShare) return;
    setBusy(true);
    setError(false);
    try {
      const result = await shareMultipleFiles(files, {
        title,
        text: includeCaption ? captionText : undefined,
        downloadFallback: false,
      });
      setStatus(
        t(
          language,
          result.method === "cancelled"
            ? "reader.shareCancelled"
            : result.method === "shared"
              ? "reader.ayahCardHandedOff"
              : "reader.shareError",
        ),
      );
      setError(result.method === "error");
    } catch (cause) {
      reportError(cause, "ayah-card-share");
      setError(true);
      setStatus(t(language, "reader.shareError"));
    } finally {
      setBusy(false);
    }
  };
  const saveExport = async (mode: "active" | "zip" | "individual") => {
    if (!ready || !current) return;
    setBusy(true);
    setError(false);
    try {
      if (mode === "active") {
        await saveFile(current.file);
      } else if (mode === "individual") {
        for (const file of files) await saveFile(file);
      } else {
        await saveFile(await createShareArchive(files, completeText));
      }
      setStatus(t(language, "reader.ayahCardDownloadStarted"));
    } catch (cause) {
      reportError(cause, "ayah-card-save");
      setError(true);
      setStatus(t(language, "reader.shareError"));
    } finally {
      setBusy(false);
    }
  };
  const copyTextValue = async (kind: "text" | "link") => {
    const value = kind === "link" ? readingLink : captionText;
    if (!value) return;
    if (!canCopyText) {
      setManualCopyKind(kind);
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setError(false);
      setStatus(t(language, kind === "link" ? "shareStudio.readingLinkCopied" : "shareStudio.textCopied"));
    } catch (cause) {
      reportError(cause, "ayah-card-copy");
      setManualCopyKind(kind);
      setError(true);
      setStatus(t(language, "reader.copyError"));
    }
  };
  const current = pages[active];
  return (
    <div
      ref={surface}
      className="ayah-share-studio"
      data-testid="ayah-share-studio"
      data-view={view}
      data-scroll-whole={scrollWholeDialog || undefined}
      onPointerDownCapture={() => {
        pointerPressing.current = true;
      }}
      onPointerUpCapture={() => {
        pointerPressing.current = false;
      }}
      onPointerCancelCapture={() => {
        pointerPressing.current = false;
      }}
      onKeyDownCapture={() => {
        pointerPressing.current = false;
      }}
      onFocusCapture={(event) => {
        // Keep the press target stable through pointerup.
        if (!pointerPressing.current && event.target !== heading.current) {
          event.target.scrollIntoView?.({ block: "nearest", inline: "nearest" });
        }
      }}
      lang={language}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <header className="ayah-share-header">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => (view === "customize" ? changeView("quick") : onBack())}
          aria-label={t(language, view === "customize" ? "shareStudio.backToPreview" : "common.back")}
        >
          <SharingArrow language={language} action="previous" />
        </Button>
        <div className="min-w-0 flex-1">
          <h2
            ref={heading}
            tabIndex={-1}
            className="text-lg font-semibold text-foreground break-words [overflow-wrap:anywhere]"
          >
            {t(language, view === "customize" ? "shareStudio.customizeTitle" : "reader.ayahCardTitle")}
          </h2>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label={t(language, "common.close")}>
          <X aria-hidden="true" />
        </Button>
      </header>
      <ScrollEdgeViewport
        viewportRef={bodyRef}
        frameClassName="sharing-scroll-frame"
        className="ayah-share-body"
        edgeSurface="var(--card)"
        data-vaul-no-drag
      >
        <div
          className="ayah-share-preview"
          data-testid="sharing-preview"
          data-inspect={inspect || undefined}
          aria-busy={generating}
        >
          {current && (
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold">{t(language, "shareStudio.previewHeading")}</span>
              <Button
                variant="outline"
                className="min-h-11 h-auto whitespace-normal"
                aria-expanded={inspect}
                onClick={() => setInspect((value) => !value)}
              >
                {inspect ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
                {t(language, inspect ? "shareStudio.closeInspect" : "shareStudio.inspect")}
              </Button>
            </div>
          )}
          <p className="mb-2 text-sm text-muted-foreground" dir="auto">
            {title}
          </p>
          {current ? (
            <figure>
              <img
                src={current.url}
                alt={t(language, "reader.ayahCardPreview", {
                  title,
                  page: formatNumerals(active + 1, language),
                  total: formatNumerals(pages.length, language),
                })}
                width={current.width}
                height={current.height}
              />
              <figcaption className="mt-2 text-center text-sm text-muted-foreground">
                {t(language, "reader.ayahCardCount", {
                  page: formatNumerals(active + 1, language),
                  total: formatNumerals(pages.length, language),
                })}
              </figcaption>
            </figure>
          ) : (
            <div className="ayah-share-placeholder" aria-hidden="true" />
          )}
          {pages.length > 1 && (
            <div className="sharing-card-navigation">
              <Button
                variant="outline"
                disabled={active === 0 || generating || busy}
                onClick={() => setActive((value) => value - 1)}
              >
                <SharingArrow language={language} action="previous" />
                {t(language, "common.previous")}
              </Button>
              <Button
                variant="outline"
                disabled={active === pages.length - 1 || generating || busy}
                onClick={() => setActive((value) => value + 1)}
              >
                {t(language, "common.next")}
                <SharingArrow language={language} action="next" />
              </Button>
            </div>
          )}
          {view === "quick" && (
            <details className="mt-3 rounded-xl border border-border p-3 text-center">
              <summary className="min-h-11 cursor-pointer text-sm font-semibold">
                {t(language, "reader.ayahCardText")}
              </summary>
              <p className="text-sm font-semibold" dir="auto">
                {title}
              </p>
              <p lang="ar" dir="rtl" className="zikr-text text-xl leading-[1.7]" style={QURAN_TEXT_STYLE}>
                <AyahMushafText text={text} verseKey={verseKey} pageNumber={pageNumber} language={language} />
              </p>
              {input.translation && (
                <div lang="en" dir="ltr" className="mt-3 text-sm leading-relaxed">
                  <p className="font-semibold">Saheeh International</p>
                  <p>{input.translation.text}</p>
                </div>
              )}
              {input.meanings && (
                <div
                  lang="ar"
                  dir="rtl"
                  className="ayah-share-meanings mt-3 whitespace-pre-line text-sm leading-relaxed"
                >
                  <p className="font-semibold">{input.meanings.label}</p>
                  <table
                    role="table"
                    className="ayah-share-glossary mt-2 w-full table-fixed border-collapse text-start"
                  >
                    <thead>
                      <tr>
                        <th scope="col" className="w-[28%] border-b border-border p-2 text-start">
                          {t("ar", "shareStudio.glossaryWord")}
                        </th>
                        <th scope="col" className="border-b border-border p-2 text-start">
                          {t("ar", "shareStudio.glossaryMeaning")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {meanings.map((meaning) => (
                        <tr key={meaning.id}>
                          <th
                            scope="row"
                            className="border-b border-border p-2 text-start align-top font-semibold break-words"
                          >
                            {meaning.word}
                          </th>
                          <td className="border-b border-border p-2 align-top break-words">
                            {meaning.explanationArabic}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </details>
          )}
        </div>
        <div className="ayah-share-settings space-y-4 min-w-0">
          {view === "quick" ? (
            <>
              <ShareFormatBar
                value={format}
                onChange={(next) => update({ format: next })}
                language={language}
                disabled={busy}
                recommended="portrait"
              />
              <div className="sharing-caption space-y-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={includeCaption}
                  aria-labelledby={captionLabelId}
                  aria-describedby={pages.length > 1 ? captionNoteId : undefined}
                  disabled={busy || (includeTranslation && !translationLoaded)}
                  onClick={() => setIncludeCaption((previous) => !previous)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-3 py-2 text-start text-sm font-semibold hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50"
                >
                  <span className="min-w-0">
                    <span id={captionLabelId} className="block">
                      {t(language, "shareStudio.includeCaption")}
                    </span>
                    {pages.length > 1 && (
                      <span id={captionNoteId} className="block text-xs font-normal text-muted-foreground">
                        {t(language, "reader.ayahCardComplete")}
                      </span>
                    )}
                  </span>
                  <ToggleTrack checked={includeCaption} />
                </button>
                {includeCaption && (
                  <>
                    <label className="block space-y-1 text-sm">
                      <span>{t(language, "shareStudio.captionPreview")}</span>
                      <textarea
                        readOnly
                        rows={3}
                        value={captionText}
                        dir="auto"
                        className="w-full resize-y rounded-xl border border-border bg-background p-2 text-sm leading-relaxed"
                      />
                    </label>
                    <p className="text-xs text-muted-foreground">{t(language, "shareStudio.captionHint")}</p>
                    <Button
                      variant="ghost"
                      className="min-h-11 h-auto gap-1 px-2 whitespace-normal"
                      disabled={busy || (includeTranslation && !translationLoaded)}
                      onClick={() => {
                        void (async () => {
                          try {
                            await saveFile(
                              new File([captionText], `ayah-${verseKey.replace(":", "-")}.txt`, {
                                type: "text/plain;charset=utf-8",
                              }),
                            );
                            setError(false);
                            setStatus(t(language, "reader.ayahCardDownloadStarted"));
                          } catch (cause) {
                            reportError(cause, "ayah-card-save-text");
                            setError(true);
                            setStatus(t(language, "reader.shareError"));
                          }
                        })();
                      }}
                    >
                      {t(language, "shareStudio.saveText")}
                    </Button>
                  </>
                )}
              </div>
              {pages.length > 1 && (
                <ShareMultiSaveMode
                  name="ayah-save-mode"
                  value={multiSaveMode}
                  onChange={setMultiSaveMode}
                  language={language}
                  disabled={busy}
                />
              )}
              <div className="space-y-1 text-center">
                <Button
                  ref={customizeButtonRef}
                  variant="ghost"
                  disabled={busy}
                  onClick={() => changeView("customize")}
                  className="min-h-11 w-full justify-center gap-2 text-primary font-semibold"
                >
                  <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0" />
                  <span>{t(language, "shareStudio.customizeButton")}</span>
                </Button>
                {(appearance !== "ivory" || includeTranslation || includeMeanings) && (
                  <p className="text-xs text-muted-foreground">
                    {[
                      appearance !== "ivory" ? t(language, `shareStudio.${appearance}Name`) : "",
                      includeTranslation ? t(language, "shareStudio.translation") : "",
                      includeMeanings ? t(language, "shareStudio.wordMeanings") : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div>
                <h3
                  ref={stepHeading}
                  tabIndex={-1}
                  className="sr-only rounded focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  {t(language, "shareStudio.customizeTitle")}
                </h3>
                <p className="text-xs text-muted-foreground">{t(language, "shareStudio.designOptional")}</p>
              </div>
              <ShareAppearancePicker
                value={appearance}
                onChange={(next) => update({ appearance: next })}
                language={language}
                disabled={busy}
              />
              <ShareFormatSelect
                value={format}
                onChange={(next) => update({ format: next })}
                language={language}
                disabled={busy}
              />
              <ShareDesignPicker
                value={design}
                onChange={(next) => update({ design: next })}
                language={language}
                disabled={busy}
              />
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold">{t(language, "reader.ayahCardContent")}</legend>
                <label className="ayah-share-option">
                  <input
                    type="checkbox"
                    checked={includeTranslation}
                    disabled={(!translation && !includeTranslation) || busy}
                    onChange={(event) => update({ includeTranslation: event.target.checked })}
                  />
                  {t(language, "reader.ayahCardTranslation")}
                </label>
                {!translationLoaded ? (
                  <p className="text-sm text-muted-foreground">{t(language, "reader.ayahCardTranslationLoading")}</p>
                ) : (
                  !translation && (
                    <div className="text-sm text-muted-foreground">
                      <p>{t(language, "reader.ayahCardTranslationUnavailable")}</p>
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => setTranslationRetry((value) => value + 1)}
                      >
                        {t(language, "common.tryAgain")}
                      </Button>
                    </div>
                  )
                )}
                <label className="ayah-share-option">
                  <input
                    type="checkbox"
                    checked={includeMeanings}
                    disabled={!meanings.length || busy}
                    onChange={(event) => update({ includeMeanings: event.target.checked })}
                  />
                  {t(language, "reader.ayahCardMeanings")}
                </label>
                {!meanings.length && (
                  <p className="text-sm text-muted-foreground">{t(language, "reader.ayahCardMeaningsUnavailable")}</p>
                )}
              </fieldset>
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold">{t(language, "reader.ayahCardTypography")}</legend>
                <label className="block text-sm" htmlFor="ayah-card-text-size">
                  {t(language, "reader.ayahCardTextSize")} · {formatNumerals(Math.round(textScale * 100), language)}%
                </label>
                <input
                  id="ayah-card-text-size"
                  type="range"
                  min={0.75}
                  max={1.125}
                  step={0.125}
                  value={textScale}
                  aria-valuetext={`${formatNumerals(Math.round(textScale * 100), language)}%`}
                  onChange={(event) => update({ textScale: Number(event.target.value) })}
                  disabled={busy}
                  className="min-h-11 w-full accent-primary rounded-lg focus-visible:ring-[3px] focus-visible:ring-ring"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{t(language, "reader.ayahCardSmaller")}</span>
                  <span>{t(language, "reader.ayahCardLarger")}</span>
                </div>
                <label className="ayah-share-option">
                  <input
                    type="checkbox"
                    checked={fitAyah}
                    aria-describedby="ayah-card-fit-hint"
                    disabled={busy}
                    onChange={(event) => update({ fitAyah: event.target.checked })}
                  />
                  {t(language, "reader.ayahCardFitAyah")}
                </label>
                <p id="ayah-card-fit-hint" className="text-sm text-muted-foreground">
                  {t(language, "reader.ayahCardFitHint")}
                </p>
              </fieldset>
            </>
          )}
        </div>
      </ScrollEdgeViewport>
      <footer className="ayah-share-footer">
        {view === "customize" ? (
          <Button variant="default" className="min-h-12 w-full" onClick={() => changeView("quick")}>
            {t(language, "shareStudio.backToPreview")}
          </Button>
        ) : (
          <>
            <p
              role={error ? "alert" : "status"}
              className={`text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}
            >
              {generating
                ? t(language, "reader.shareCardGenerating")
                : status || (!nativeShare && ready ? t(language, "reader.ayahCardShareUnavailable") : "")}
            </p>
            {error && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setError(false);
                  if (generationFailed) setGenerationRetry((value) => value + 1);
                }}
              >
                {t(language, "common.tryAgain")}
              </Button>
            )}
            <div className="sharing-export-actions grid gap-2">
              <Button
                variant={nativeShare ? "default" : "outline"}
                className="min-h-12 h-auto gap-1.5 px-2 py-1.5 whitespace-normal"
                disabled={!ready || !nativeShare}
                onClick={() => void share()}
              >
                <Share2 aria-hidden="true" />
                <span>
                  {pages.length > 1
                    ? t(language, "shareStudio.shareImagesButton", {
                        count: formatNumerals(pages.length, language),
                      })
                    : t(language, "reader.ayahCardShare")}
                </span>
              </Button>
              <Button
                data-sharing-download
                variant={nativeShare ? "outline" : "default"}
                className="min-h-12 h-auto gap-1.5 px-2 py-1.5 whitespace-normal"
                disabled={!ready || !current}
                onClick={() =>
                  void saveExport(pages.length > 1 ? (multiSaveMode === "individual" ? "individual" : "zip") : "active")
                }
              >
                <Download aria-hidden="true" />
                <span>
                  {pages.length > 1
                    ? t(
                        language,
                        multiSaveMode === "individual" ? "reader.ayahCardSaveAllIndividual" : "reader.ayahCardSaveAll",
                        { total: formatNumerals(pages.length, language) },
                      )
                    : t(language, "reader.ayahCardDownload")}
                </span>
              </Button>
              <Button
                data-unavailable={!copyAsImage ? "true" : undefined}
                variant="ghost"
                className="min-h-12 h-auto gap-1 px-2 py-1.5 whitespace-normal"
                disabled={!ready || !copyAsImage}
                onClick={() => {
                  if (!current) return;
                  void (async () => {
                    if (!(await copyImageToClipboard(current.file))) {
                      setError(true);
                      setStatus(t(language, "shareStudio.copyFailed"));
                      return;
                    }
                    setError(false);
                    setStatus(t(language, "shareStoryPack.copySuccess"));
                  })();
                }}
              >
                <Copy aria-hidden="true" />
                <span>{t(language, "shareStudio.copyImage")}</span>
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {pages.length > 1 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-11 gap-1.5 px-3"
                  disabled={!ready || !current}
                  onClick={() => void saveExport("active")}
                >
                  <Download aria-hidden="true" className="size-4" />
                  <span>{t(language, "reader.ayahCardDownload")}</span>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="min-h-11 gap-1.5 px-3 text-muted-foreground hover:text-foreground"
                disabled={busy || (includeTranslation && !translationLoaded)}
                onClick={() => void copyTextValue("text")}
              >
                <Copy aria-hidden="true" className="size-4" />
                <span>{t(language, "shareStudio.copyText")}</span>
              </Button>
              {readingLink && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="min-h-11 gap-1.5 px-3 text-muted-foreground hover:text-foreground"
                  disabled={busy}
                  title={readingLink}
                  onClick={() => void copyTextValue("link")}
                >
                  <ExternalLink aria-hidden="true" className="size-4" />
                  <span>{t(language, "shareStudio.copyReadingLink")}</span>
                </Button>
              )}
            </div>
            {manualCopyKind && (
              <div className="space-y-1 text-sm">
                <label className="block space-y-1">
                  <span>
                    {t(language, manualCopyKind === "link" ? "shareStudio.readingLink" : "shareStudio.captionPreview")}
                  </span>
                  <textarea
                    ref={manualCopyField}
                    readOnly
                    rows={manualCopyKind === "link" ? 2 : 3}
                    value={manualCopyKind === "link" ? (readingLink ?? "") : captionText}
                    dir={manualCopyKind === "link" ? "ltr" : "auto"}
                    className="w-full resize-y rounded-xl border border-border bg-background p-2 text-sm leading-relaxed"
                  />
                </label>
                <p role="status" className="text-xs text-muted-foreground">
                  {t(language, canCopyText ? "shareStudio.selectToCopy" : "shareStudio.copyTextUnavailable")}
                </p>
              </div>
            )}
          </>
        )}
      </footer>
    </div>
  );
}
