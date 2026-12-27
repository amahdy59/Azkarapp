import { useEffect, useId, useRef, useState } from "react";
import { QURAN_WORD_MEANING_SOURCE } from "../content/quranWordMeanings";
import { getSurahDisplayName } from "../content/surahInfo";
import { formatNumerals } from "../formatting";
import { dailyLearningCT as copy } from "../i18n/dailyLearningC";
import {
  dailyAyahIdentity,
  resolveDailyAyah,
  type DailyAyahTarget,
  type OpenDailyAyah,
} from "../learning/dailyLearningAyah";
import type { AppLanguage } from "../types";
import { Button } from "./ui/button";
import { retryableScreen } from "./RetryableScreen";

const DailyAyahTafsir = retryableScreen(() => import("./AyahTafsir"));

/** Key the study state by exact occurrence/day/revision so reveal never carries across identities. */
export function DailyAyahReading(props: {
  language: AppLanguage;
  target: DailyAyahTarget;
  onOpenAyah?: OpenDailyAyah;
}) {
  return <DailyAyahOccurrence key={dailyAyahIdentity(props.target)} {...props} />;
}

function DailyAyahOccurrence({
  language,
  target,
  onOpenAyah,
}: {
  language: AppLanguage;
  target: DailyAyahTarget;
  onOpenAyah?: OpenDailyAyah;
}) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const [tafsir, setTafsir] = useState(false);
  const meaning = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (revealed) meaning.current?.focus();
  }, [revealed]);
  const question = resolveDailyAyah(target);
  if (!question) return <p role="alert">{copy(language, "ayahUnavailable")}</p>;
  const [surah, ayah] = question.verseKey.split(":");
  const reference = `${getSurahDisplayName(Number(surah), language)} · ${formatNumerals(Number(ayah), language)}`;
  const words = question.ayahText.split(" ");
  return (
    <article className="daily-ayah-reading space-y-5" aria-labelledby={`${id}-title`} data-testid="daily-ayah-reading">
      <h3 id={`${id}-title`} className="text-lg font-bold">
        {reference}
      </h3>
      <p
        className="zikr-text text-2xl whitespace-pre-wrap leading-loose"
        lang="ar"
        dir="rtl"
        data-testid="daily-ayah-context"
      >
        {words.map((word, index) => (
          <span key={index}>
            {index > 0 && " "}
            {index === question.wordPosition - 1 ? (
              <strong className="underline decoration-primary decoration-2 underline-offset-4">{word}</strong>
            ) : (
              word
            )}
          </span>
        ))}
      </p>
      <p className="text-sm">
        {copy(language, "contextWord")}{" "}
        <bdi lang="ar" dir="rtl" className="font-bold">
          {question.word}
        </bdi>
      </p>
      <p className="text-sm text-muted-foreground">{copy(language, "studyOnly")}</p>
      {!revealed && (
        <Button onClick={() => setRevealed(true)} aria-expanded={false}>
          {copy(language, "reveal")}
        </Button>
      )}
      {revealed && (
        <section
          className="space-y-4 border-t border-border pt-4"
          data-testid="daily-ayah-meaning"
          aria-labelledby={`${id}-meaning`}
        >
          <h4 id={`${id}-meaning`} ref={meaning} tabIndex={-1} className="text-title font-bold">
            {copy(language, "wordMeaning")}
          </h4>
          <p className="text-lg font-semibold" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
            {question.options[0]![language]}
          </p>
          {language === "en" && <p className="text-sm text-muted-foreground">{copy(language, "editorialGloss")}</p>}
          <details className="text-sm">
            <summary className="daily-study-summary">{copy(language, "wordSource")}</summary>
            <p className="py-3" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
              {language === "ar" ? QURAN_WORD_MEANING_SOURCE.nameArabic : QURAN_WORD_MEANING_SOURCE.nameEnglish}
            </p>
            <p className="text-sm">
              {copy(language, "occurrence", { position: formatNumerals(question.wordPosition, language), reference })}
            </p>
            {language === "en" && (
              <p lang="ar" dir="rtl" className="py-3">
                {question.options[0]!.ar}
              </p>
            )}
          </details>
          <p className="text-sm text-muted-foreground">{copy(language, "tafsirScope")}</p>
          <Button variant="outline" onClick={() => setTafsir((open) => !open)} aria-expanded={tafsir}>
            {copy(language, tafsir ? "closeTafsir" : "openTafsir")}
          </Button>
          {tafsir && (
            <section className="space-y-3" aria-label={copy(language, "openTafsir")}>
              <DailyAyahTafsir verseKey={question.verseKey} pageNumber={question.page} language={language} />
            </section>
          )}
        </section>
      )}
      {onOpenAyah && (
        <Button variant="outline" onClick={() => onOpenAyah(question.page, question.verseKey)}>
          {copy(language, "openExactAyah")}
        </Button>
      )}
    </article>
  );
}
