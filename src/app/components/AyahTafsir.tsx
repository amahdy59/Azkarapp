import { getSurahDisplayName } from "../content/surahInfo";
import { useEffect, useRef, useState } from "react";
import { formatNumerals } from "../formatting";
import { ConfirmDialog } from "./ConfirmDialog";
import { DownloadProgress } from "./DownloadProgress";
import type { AppLanguage } from "../types";
import { useTafsir } from "../hooks/useTafsir";
import { adjacentAyahKey, type TafsirSource } from "../content/tafsir";
import { tafsirText as tt } from "../i18n/tafsir";
import { studyText } from "../i18n/mushafStudy";
import { Button } from "./ui/button";
import { BookOpen, Download, ChevronDown } from "./icons";
import "./ayah-tafsir.css";

export default function AyahTafsir({
  verseKey,
  pageNumber,
  language,
  onNavigate,
  study = false,
  onSource,
  canPrevious = true,
  canNext = true,
  pageKeys,
  onSelect,
  selectedVerseKey = verseKey,
}: {
  verseKey: string;
  pageNumber?: number;
  language: AppLanguage;
  onNavigate?: (key: string, page: number) => void;
  study?: boolean;
  onSource?: (source: TafsirSource) => void;
  canPrevious?: boolean;
  canNext?: boolean;
  pageKeys?: readonly string[];
  onSelect?: (key: string) => void;
  selectedVerseKey?: string | null;
}) {
  const [offlineOpen, setOfflineOpen] = useState(false);
  const {
    result,
    readings,
    retry,
    navigate,
    navigating,
    navigationError,
    offline,
    offlineLoading,
    operation,
    progress,
    offlineError,
    download,
    cancel,
    remove,
  } = useTafsir(verseKey, pageNumber, onNavigate, offlineOpen, pageKeys);
  const sectionRef = useRef<HTMLElement>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const surah = Number(verseKey.split(":")[0]);
  const currentSaved = offline.saved.includes(surah);
  const reading = result?.key === verseKey ? result.value : undefined;
  const source = reading?.source ?? Object.values(readings).find((item) => item.value)?.value?.source;
  const scope = pageKeys?.join(",");
  const precedingReady = pageKeys?.slice(0, pageKeys.indexOf(verseKey)).every((key) => !!readings[key]) ?? true;
  const previousSelection = useRef({ scope, key: verseKey });
  useEffect(() => {
    const previous = previousSelection.current;
    const fromNavigation = !!sectionRef.current?.querySelector(".tafsir-nav-region")?.contains(document.activeElement);
    if (previous.key !== verseKey && !precedingReady && (previous.scope === scope || fromNavigation)) return;
    previousSelection.current = { scope, key: verseKey };
    // A page opens at its beginning. Later selections reveal only inside its scrollport.
    if (!scope || (previous.scope !== scope && !fromNavigation) || previous.key === verseKey) return;
    const region = sectionRef.current?.closest<HTMLElement>(".mushaf-study-prose");
    const selected = sectionRef.current?.querySelector<HTMLElement>('[data-tafsir-verse][aria-current="true"]');
    if (!region || !selected) return;
    if (fromNavigation) selected.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    const view = region.getBoundingClientRect();
    const bounds = selected.getBoundingClientRect();
    if (bounds.top < view.top || bounds.bottom > view.bottom) region.scrollTop += bounds.top - view.top;
  }, [scope, verseKey, precedingReady]);
  useEffect(() => {
    if (source) onSource?.(source);
  }, [source, onSource]);
  const navigation = (
    <>
      {onNavigate && pageNumber && (
        <div className="tafsir-nav-region mb-3">
          <div className="tafsir-nav-grid">
            <Button
              variant="outline"
              className="tafsir-nav-btn"
              aria-disabled={navigating || !canPrevious || !adjacentAyahKey(verseKey, -1)}
              onClick={() => {
                if (canPrevious) void navigate(-1);
              }}
            >
              {tt(language, "previous")}
            </Button>
            <Button
              variant="outline"
              className="tafsir-nav-btn"
              aria-disabled={navigating || !canNext || !adjacentAyahKey(verseKey, 1)}
              onClick={() => {
                if (canNext) void navigate(1);
              }}
            >
              {tt(language, "next")}
            </Button>
          </div>
        </div>
      )}
    </>
  );
  return (
    <section
      ref={sectionRef}
      className="tafsir-section mb-3 border-b border-border/60 py-4 text-start"
      aria-label={tt(language, "title")}
      data-testid="ayah-tafsir"
    >
      {!study && <h3 className="mb-3 font-semibold text-primary">{tt(language, "title")}</h3>}
      {reading && !study && (
        <p className="mb-3 text-xs text-muted-foreground">
          <bdi lang={language === "ar" ? "ar" : "en"}>
            {language === "ar" ? reading.source.title : reading.source.titleEnglish}
          </bdi>{" "}
          · {reading.source.provider} · {tt(language, "version", { version: reading.source.version })}
        </p>
      )}
      {!study && navigation}
      <p className="sr-only" role="status">
        {reading && !pageKeys
          ? tt(language, "ready", {
              surah: getSurahDisplayName(surah, language),
              ayah: formatNumerals(verseKey.split(":")[1]!, language),
            })
          : ""}
      </p>
      {navigating && <p role="status">{tt(language, "navigating")}</p>}
      {navigationError && <p role="alert">{tt(language, "navigationError")}</p>}
      {!pageKeys && (!result || result.key !== verseKey) && (
        <p role="status" className="text-sm text-muted-foreground">
          {tt(language, "loading")}
        </p>
      )}
      {!pageKeys && result?.key === verseKey && result.error && (
        <div className="space-y-2">
          <p role="status" className="text-sm">
            {tt(language, "unavailable")}
          </p>
          <Button variant="outline" onClick={retry}>
            {tt(language, "retry")}
          </Button>
        </div>
      )}
      {(pageKeys ?? [verseKey]).map((key) => {
        const item = pageKeys ? readings[key] : result;
        const value = item?.value;
        return (
          <div
            key={key}
            data-tafsir-verse={pageKeys ? key : undefined}
            aria-current={pageKeys && key === selectedVerseKey ? "true" : undefined}
            dir={pageKeys ? "rtl" : undefined}
          >
            {pageKeys && (
              <button
                type="button"
                className="tafsir-page-reference"
                aria-label={studyText(language, "select", { reference: key })}
                aria-pressed={key === selectedVerseKey}
                onClick={() => onSelect?.(key)}
              >
                <bdi lang="ar" dir="ltr">
                  {formatNumerals(key.split(":")[1]!, "ar")}
                </bdi>
              </button>
            )}
            {pageKeys && " "}
            {pageKeys && !item && <p className="text-sm text-muted-foreground">{tt(language, "loading")}</p>}
            {pageKeys && item?.error && (
              <div className="space-y-2">
                <p className="text-sm">{tt(language, "unavailable")}</p>
                <Button variant="outline" onClick={retry}>
                  {tt(language, "retry")}
                </Button>
              </div>
            )}
            {value && (
              <>
                <p
                  lang="ar"
                  dir="rtl"
                  className="text-base leading-loose whitespace-pre-wrap text-foreground"
                  data-testid="tafsir-text"
                >
                  {value.entry[2]}
                </p>
                {!!value.entry[3] && (
                  <div className="mt-3">
                    <h4 className="font-semibold text-sm">{tt(language, "footnotes")}</h4>
                    <p lang="ar" dir="rtl" className="text-sm leading-loose whitespace-pre-wrap">
                      {value.entry[3]}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}
      {pageKeys && (
        <p className="sr-only" role="status">
          {pageKeys.some((key) => !readings[key])
            ? tt(language, "loading")
            : pageKeys.some((key) => readings[key]?.error)
              ? tt(language, "pagePartial")
              : tt(language, "pageReady", { page: formatNumerals(pageNumber ?? 1, language) })}
        </p>
      )}
      {study && navigation}
      <div className={study ? "tafsir-end-matter" : undefined}>
        {source && (
          <details
            className={
              study ? "tafsir-resource-row text-sm text-muted-foreground" : "mt-3 text-sm text-muted-foreground"
            }
            data-testid="tafsir-source"
          >
            <summary className="min-h-11 cursor-pointer py-3 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
              {study && <BookOpen size={18} aria-hidden="true" />}
              <span>{tt(language, study ? "sourceShort" : "source")}</span>
              {study && <ChevronDown className="tafsir-detail-chevron" size={16} aria-hidden="true" />}
            </summary>
            <p lang="ar" dir="rtl">
              {source.title} — {source.issuer}
            </p>
            {language === "en" && (
              <p>
                {source.titleEnglish} — {source.issuerEnglish}
              </p>
            )}
            <p>
              {source.provider} · {tt(language, "version", { version: source.version })}
            </p>
            <a
              href={source.termsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center underline focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              {tt(language, "terms")}
            </a>
          </details>
        )}
        <details
          className={study ? "tafsir-resource-row text-sm" : "mt-3 text-sm"}
          data-testid="tafsir-offline"
          onToggle={(event) => setOfflineOpen(event.currentTarget.open)}
        >
          <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
            {study && <Download size={18} aria-hidden="true" />}
            <span className="tafsir-resource-label">
              {tt(language, study ? "offlineShort" : "offline")}
              {study && reading && (
                <span
                  className="tafsir-resource-status"
                  data-testid="tafsir-readiness"
                  role={operation && !offlineOpen ? "status" : undefined}
                >
                  {operation
                    ? tt(language, "progress", {
                        count: formatNumerals(progress.completed, language),
                        total: formatNumerals(progress.total, language),
                      })
                    : reading.persisted
                      ? tt(language, "saved")
                      : tt(language, "memory")}
                </span>
              )}
            </span>
            {study && <ChevronDown className="tafsir-detail-chevron" size={16} aria-hidden="true" />}
          </summary>
          <div className="space-y-3" aria-busy={offlineLoading}>
            {offlineLoading && <p role="status">{tt(language, "loading")}</p>}
            {reading && !study && (
              <p role="status" data-testid="tafsir-readiness">
                {currentSaved && reading.persisted ? tt(language, "saved") : tt(language, "memory")}
              </p>
            )}
            <p data-testid="tafsir-saved-count">
              {tt(language, "progress", {
                count: formatNumerals(offline.saved.length, language),
                total: formatNumerals(114, language),
              })}
            </p>
            <p className="text-xs text-muted-foreground">{tt(language, "keepOpen")}</p>
            {offline.unknown && <p role="alert">{tt(language, "unknown")}</p>}
            {(offlineError || !offline.available) && <p role="alert">{tt(language, "offlineError")}</p>}
            {operation && (!study || offlineOpen) && (
              <DownloadProgress
                completed={progress.completed}
                total={progress.total}
                active
                language={language}
                label={tt(language, operation === "update" ? "updating" : "offline")}
              />
            )}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button
                variant="outline"
                aria-disabled={offlineLoading || !!operation || !offline.available || offline.unknown || currentSaved}
                onClick={() => {
                  if (!offlineLoading && !operation && offline.available && !offline.unknown && !currentSaved)
                    void download("save");
                }}
              >
                {tt(language, "save")}
              </Button>
              <Button
                variant="outline"
                aria-disabled={
                  offlineLoading || !!operation || !offline.available || offline.unknown || offline.saved.length === 114
                }
                onClick={() => {
                  if (
                    !offlineLoading &&
                    !operation &&
                    offline.available &&
                    !offline.unknown &&
                    offline.saved.length < 114
                  )
                    void download("all");
                }}
              >
                {tt(language, "all")}
              </Button>
              {offline.update && (
                <Button
                  variant="outline"
                  aria-disabled={offlineLoading || !!operation}
                  onClick={() => {
                    if (!offlineLoading && !operation) void download("update");
                  }}
                >
                  {tt(language, "update")}
                </Button>
              )}
              {operation && (!study || offlineOpen) && (
                <Button variant="outline" onClick={() => void cancel()}>
                  {tt(language, "cancel")}
                </Button>
              )}
              <Button
                variant="outline"
                aria-disabled={offlineLoading || !offline.available || !offline.hasFiles}
                onClick={() => {
                  if (!offlineLoading && offline.available && offline.hasFiles) setConfirmRemove(true);
                }}
              >
                {tt(language, "remove")}
              </Button>
            </div>
          </div>
        </details>
        {study && operation && !offlineOpen && (
          <Button variant="outline" className="tafsir-collapsed-cancel" onClick={() => void cancel()}>
            {tt(language, "cancel")}
          </Button>
        )}
      </div>
      <ConfirmDialog
        portalContainer={sectionRef.current?.closest<HTMLElement>("[data-overlay-surface]")}
        open={confirmRemove}
        title={tt(language, "removeTitle")}
        description={tt(language, "removeBody")}
        confirmLabel={tt(language, "confirm")}
        cancelLabel={tt(language, "keep")}
        destructive
        onCancel={() => setConfirmRemove(false)}
        onConfirm={async () => {
          try {
            await remove();
            setConfirmRemove(false);
          } catch {
            throw new Error(tt(language, "removeError"));
          }
        }}
      />
    </section>
  );
}
