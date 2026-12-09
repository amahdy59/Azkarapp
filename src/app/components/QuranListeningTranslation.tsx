import { useState } from "react";
import type { QuranTranslationVerse } from "../content/quranTranslation";
import type { TextSizeOption } from "../types";
import { t } from "../i18n";
import { ChevronDown } from "./icons";
import "./quran-listening-translation.css";
import { QuranTranslationText } from "./QuranTranslationText";

export function QuranListeningTranslation({
  verses,
  activeVerseKey,
  follow,
  textSize,
  pageNumber,
  onManualBrowse,
  onResumeFollowing,
  pane = false,
  hidden = false,
}: {
  pane?: boolean;
  hidden?: boolean;
  verses: readonly QuranTranslationVerse[];
  activeVerseKey: string | null;
  follow: boolean;
  textSize: TextSizeOption;
  pageNumber: number;
  onManualBrowse?: () => void;
  onResumeFollowing?: () => void;
}) {
  const [open, setOpen] = useState(true);
  const reading = verses.length ? (
    <QuranTranslationText
      verses={verses}
      activeVerseKey={activeVerseKey}
      follow={follow && (pane ? !hidden : open)}
      pageNumber={pageNumber}
      textSize={textSize}
      label={t("en", "quranListening.translation")}
      className="audio-listening-translation-text"
      onManualBrowse={onManualBrowse}
    />
  ) : (
    <p>{t("en", "quranListening.translationUnavailable")}</p>
  );
  if (pane)
    return (
      <section
        className="audio-listening-translation-pane"
        hidden={hidden}
        dir="ltr"
        lang="en"
        data-testid="quran-page-translation"
      >
        {reading}
      </section>
    );
  return (
    <details
      className="audio-listening-translation"
      dir="ltr"
      lang="en"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      data-testid="quran-page-translation"
    >
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 py-3 text-sm focus-visible:ring-[3px] focus-visible:ring-ring">
        <ChevronDown size={18} aria-hidden="true" />
        <span className="font-semibold">{t("en", "quranListening.translation")}</span>
        {verses.length > 0 && (
          <span className="ms-auto text-label text-muted-foreground">
            {verses[0]!.verseKey} &ndash; {verses.at(-1)!.verseKey}
          </span>
        )}
      </summary>
      {reading}
      {!follow && onResumeFollowing && (
        <button type="button" className="quran-meaning-resume" onClick={onResumeFollowing}>
          {t("en", "quranListening.resumeFollowing")}
        </button>
      )}
    </details>
  );
}
