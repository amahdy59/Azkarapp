import { useEffect, useState } from "react";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { loadPageEnglishTranslation, type QuranPageVerseTranslation } from "../content/quranTranslations";

export interface QuranPageTranslationPanelProps {
  pageNumber: number;
  surahName: string;
  verses: ReadonlyArray<{ k: string }>;
  language: AppLanguage;
  direction?: "ltr" | "rtl";
  className?: string;
}

export function QuranPageTranslationPanel({
  pageNumber,
  surahName,
  verses,
  language,
  direction: _direction = "ltr",
  className = "",
}: QuranPageTranslationPanelProps) {
  const [translations, setTranslations] = useState<QuranPageVerseTranslation[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    void loadPageEnglishTranslation(verses)
      .then((data) => {
        if (!active) return;
        setTranslations(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setTranslations([]);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pageNumber, verses]);

  return (
    <section
      aria-label="Page translation"
      dir="ltr"
      lang="en"
      className={`flex flex-col h-full max-h-[85vh] w-full max-w-md rounded-2xl border border-border/80 bg-card/90 shadow-sm backdrop-blur-md overflow-hidden text-start ${className}`}
    >
      <header className="flex items-center justify-between border-b border-border/60 px-4 py-3 bg-muted/30 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            {t(language, "quranListening.translation")}
          </span>
          <span className="text-xs text-muted-foreground">· {surahName}</span>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {t(language, "mushaf.pageLabel", { page: formatNumerals(pageNumber, language) })}
        </span>
      </header>

      <div
        role="region"
        aria-label={`Translation for page ${pageNumber}`}
        className="flex-1 overflow-y-auto p-4 space-y-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring/40"
      >
        {loading ? (
          <div role="status" className="flex items-center justify-center py-12 text-sm text-muted-foreground">
            {t(language, "common.loading")}…
          </div>
        ) : translations && translations.length > 0 ? (
          translations.map((item) => (
            <p key={item.verseKey} className="text-sm leading-relaxed text-foreground group">
              <span className="inline-flex items-center justify-center me-2 min-w-6 h-5 rounded-full bg-primary/10 px-1.5 text-micro font-bold text-primary">
                {item.ayahNumber}
              </span>
              <span>{item.text}</span>
            </p>
          ))
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {t(language, "quranListening.translationUnavailable")}
          </p>
        )}
      </div>
    </section>
  );
}
