import { getSurahDisplayName } from "../content/surahInfo";
import { useRef, useState } from "react";
import { formatNumerals } from "../formatting";
import { ConfirmDialog } from "./ConfirmDialog";
import { DownloadProgress } from "./DownloadProgress";
import type { AppLanguage } from "../types";
import { useTafsir } from "../hooks/useTafsir";
import { adjacentAyahKey } from "../content/tafsir";
import { tafsirText as tt } from "../i18n/tafsir";
import { Button } from "./ui/button";
import "./ayah-tafsir.css";

export default function AyahTafsir({
  verseKey,
  pageNumber,
  language,
  onNavigate,
}: {
  verseKey: string;
  pageNumber?: number;
  language: AppLanguage;
  onNavigate?: (key: string, page: number) => void;
}) {
  const {
    result,
    retry,
    navigate,
    navigating,
    navigationError,
    offline,
    operation,
    progress,
    offlineError,
    download,
    cancel,
    remove,
  } = useTafsir(verseKey, pageNumber, onNavigate);
  const sectionRef = useRef<HTMLElement>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const surah = Number(verseKey.split(":")[0]);
  const currentSaved = offline.saved.includes(surah);
  const reading = result?.value;
  return (
    <section
      ref={sectionRef}
      className="tafsir-section mb-3 border-b border-border/60 py-4 text-start"
      aria-label={tt(language, "title")}
      data-testid="ayah-tafsir"
    >
      <h3 className="mb-3 font-semibold text-primary">{tt(language, "title")}</h3>
      {reading && (
        <p className="mb-3 text-xs text-muted-foreground">
          <bdi lang={language === "ar" ? "ar" : "en"}>
            {language === "ar" ? reading.source.title : reading.source.titleEnglish}
          </bdi>{" "}
          · {reading.source.provider} · {tt(language, "version", { version: reading.source.version })}
        </p>
      )}
      {onNavigate && pageNumber && (
        <div className="tafsir-nav-region mb-3">
          <div className="tafsir-nav-grid">
            <Button
              variant="outline"
              className="tafsir-nav-btn"
              aria-disabled={navigating || !adjacentAyahKey(verseKey, -1)}
              onClick={() => void navigate(-1)}
            >
              {tt(language, "previous")}
            </Button>
            <Button
              variant="outline"
              className="tafsir-nav-btn"
              aria-disabled={navigating || !adjacentAyahKey(verseKey, 1)}
              onClick={() => void navigate(1)}
            >
              {tt(language, "next")}
            </Button>
          </div>
        </div>
      )}
      <p className="sr-only" role="status">
        {reading
          ? tt(language, "ready", {
              surah: getSurahDisplayName(surah, language),
              ayah: formatNumerals(verseKey.split(":")[1]!, language),
            })
          : ""}
      </p>
      {navigating && <p role="status">{tt(language, "navigating")}</p>}
      {navigationError && <p role="alert">{tt(language, "navigationError")}</p>}
      {!result && (
        <p role="status" className="text-sm text-muted-foreground">
          {tt(language, "loading")}
        </p>
      )}
      {result?.error && (
        <div className="space-y-2">
          <p role="status" className="text-sm">
            {tt(language, "unavailable")}
          </p>
          <Button variant="outline" onClick={retry}>
            {tt(language, "retry")}
          </Button>
        </div>
      )}
      {reading && (
        <>
          <p
            lang="ar"
            dir="rtl"
            className="text-base leading-loose whitespace-pre-wrap text-foreground"
            data-testid="tafsir-text"
          >
            {reading.entry[2]}
          </p>
          {!!reading.entry[3] && (
            <div className="mt-3">
              <h4 className="font-semibold text-sm">{tt(language, "footnotes")}</h4>
              <p lang="ar" dir="rtl" className="text-sm leading-loose whitespace-pre-wrap">
                {reading.entry[3]}
              </p>
            </div>
          )}
          <details className="mt-3 text-sm text-muted-foreground">
            <summary className="min-h-11 cursor-pointer py-3 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
              {tt(language, "source")}
            </summary>
            <p lang="ar" dir="rtl">
              {reading.source.title} — {reading.source.issuer}
            </p>
            {language === "en" && (
              <p>
                {reading.source.titleEnglish} — {reading.source.issuerEnglish}
              </p>
            )}
            <p>
              {reading.source.provider} · {tt(language, "version", { version: reading.source.version })}
            </p>
            <a
              href={reading.source.termsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center underline focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              {tt(language, "terms")}
            </a>
          </details>
        </>
      )}
      <details className="mt-3 text-sm" data-testid="tafsir-offline">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
          {tt(language, "offline")}
        </summary>
        <div className="space-y-3">
          {reading && (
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
          {operation && (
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
              aria-disabled={!!operation || !offline.available || offline.unknown || currentSaved}
              onClick={() => {
                if (!operation && offline.available && !offline.unknown && !currentSaved) void download("save");
              }}
            >
              {tt(language, "save")}
            </Button>
            <Button
              variant="outline"
              aria-disabled={!!operation || !offline.available || offline.unknown || offline.saved.length === 114}
              onClick={() => {
                if (!operation && offline.available && !offline.unknown && offline.saved.length < 114)
                  void download("all");
              }}
            >
              {tt(language, "all")}
            </Button>
            {offline.update && (
              <Button
                variant="outline"
                aria-disabled={!!operation}
                onClick={() => {
                  if (!operation) void download("update");
                }}
              >
                {tt(language, "update")}
              </Button>
            )}
            {operation && (
              <Button variant="outline" onClick={() => void cancel()}>
                {tt(language, "cancel")}
              </Button>
            )}
            <Button
              variant="outline"
              aria-disabled={!offline.available || !offline.hasFiles}
              onClick={() => {
                if (offline.available && offline.hasFiles) setConfirmRemove(true);
              }}
            >
              {tt(language, "remove")}
            </Button>
          </div>
        </div>
      </details>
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
