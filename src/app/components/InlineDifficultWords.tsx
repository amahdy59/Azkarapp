import type { AppLanguage } from "../types";
import type { QuranWordMeaning } from "../content/quranWordMeanings";
import { t } from "../i18n";

export function InlineDifficultWords({
  meanings,
  language,
  alignment = "center",
}: {
  meanings: readonly (Pick<QuranWordMeaning, "id" | "word" | "explanationArabic"> & {
    wordEnglish?: string;
    explanationEnglish?: string;
  })[];
  language: AppLanguage;
  alignment?: "center" | "start";
}) {
  if (meanings.length === 0) return null;
  const direction = language === "ar" ? "rtl" : "ltr";
  return (
    <section className="mt-3 w-full" data-testid="inline-difficult-words" dir={direction}>
      <h3 className="sr-only">{t(language, "reader.difficultWordsLabel")}</h3>
      <div
        className={`flex flex-wrap gap-2 ${alignment === "start" ? "justify-start" : "justify-center"}`}
        role="list"
        aria-label={t(language, "reader.difficultWordsLabel")}
      >
        {meanings.map((meaning) => {
          const inEnglish = language === "en" && meaning.wordEnglish && meaning.explanationEnglish;
          const contentLanguage = inEnglish ? "en" : "ar";
          const contentDirection = inEnglish ? "ltr" : "rtl";
          return (
            <div
              key={meaning.id}
              role="listitem"
              className="inline-flex max-w-full flex-wrap items-baseline gap-x-1.5 rounded-2xl border border-border/60 bg-muted/40 px-3 py-1.5 text-start text-xs leading-relaxed"
            >
              <span className="font-ui-arabic font-bold text-primary" lang={contentLanguage} dir={contentDirection}>
                {inEnglish ? meaning.wordEnglish : meaning.word}
              </span>
              <span className="min-w-0 text-muted-foreground" lang={contentLanguage} dir={contentDirection}>
                {inEnglish ? meaning.explanationEnglish : meaning.explanationArabic}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
