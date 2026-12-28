import type { AppLanguage } from "../types";
import type { QuranWordMeaning } from "../content/quranWordMeanings";
import { t } from "../i18n";

export function InlineDifficultWords({
  meanings,
  language,
}: {
  meanings: readonly QuranWordMeaning[];
  language: AppLanguage;
}) {
  if (meanings.length === 0) return null;
  const direction = language === "ar" ? "rtl" : "ltr";
  return (
    <details className="mt-5 border-t border-border/60 pt-3" data-testid="inline-difficult-words" dir={direction}>
      <summary className="min-h-11 cursor-pointer rounded-xl px-3 py-3 text-center font-bold text-foreground focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring">
        {t(language, "reader.difficultWordsLabel")}
      </summary>
      <div className="mt-2 grid gap-2" role="list" aria-label={t(language, "reader.difficultWordsLabel")}>
        {meanings.map((meaning) => (
          <div
            key={meaning.id}
            role="listitem"
            className="flex flex-wrap items-baseline justify-between gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3 text-start shadow-xs"
          >
            <span className="font-ui-arabic text-lg font-bold text-primary" lang="ar" dir="rtl">
              {meaning.word}
            </span>
            <span className="min-w-0 flex-1 text-sm leading-6 text-foreground" lang="ar" dir="rtl">
              {meaning.explanationArabic}
            </span>
          </div>
        ))}
      </div>
    </details>
  );
}
