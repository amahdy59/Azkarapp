import { useEffect, useId, useState } from "react";
import { dailyLearningCT as copy } from "../i18n/dailyLearningC";
import {
  loadDailyHadithPack,
  resolveDailyHadith,
  type DailyHadithPack,
  type DailyHadithTarget,
} from "../learning/dailyLearningHadith";
import type { AppLanguage } from "../types";
import { Button } from "./ui/button";
<<<<<<< HEAD
import { BookOpen, Check, Lightbulb, ExternalLink } from "./icons";
=======
>>>>>>> codex/parallel-integration-20261227

/** Content-only reader for the Learn sheet and future App-owned exact-item route. */
export function DailyHadithReading({ language, target }: { language: AppLanguage; target: DailyHadithTarget }) {
  const id = useId();
  const [state, setState] = useState<{ pack?: DailyHadithPack; failed?: boolean }>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setState({});
    void loadDailyHadithPack().then(
      (pack) => {
        if (current) setState({ pack });
      },
      () => {
        if (current) setState({ failed: true });
      },
    );
    return () => {
      current = false;
    };
  }, [attempt]);
  const item = state.pack && resolveDailyHadith(state.pack, target);
  if (state.failed || (state.pack && !item))
    return (
      <div className="space-y-4">
        <p role="alert">{copy(language, "unavailable")}</p>
        {state.failed && <Button onClick={() => setAttempt((value) => value + 1)}>{copy(language, "retry")}</Button>}
      </div>
    );
  if (!state.pack || !item)
    return (
      <p role="status" aria-busy="true">
        {copy(language, "loading")}
      </p>
    );
  return (
    <article
      className="daily-hadith-reading space-y-6"
      aria-labelledby={`${id}-title`}
      data-testid="daily-hadith-reading"
    >
<<<<<<< HEAD
      <header className="daily-reading-hero">
        <span className="daily-reading-emblem" aria-hidden="true">
          <BookOpen size={26} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="daily-reading-eyebrow">
            {copy(language, item.collection)} · <bdi>{item.number}</bdi>
          </p>
          <h3 id={`${id}-title`} className="text-lg font-bold" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
            {item[language].title}
          </h3>
        </div>
      </header>
      <p className="daily-reading-badge">
        <Check size={15} aria-hidden="true" />
        {item[language].grade}
        <span className="text-muted-foreground">· HadeethEnc.com</span>
      </p>
      <section className="daily-reading-quotation" aria-label={copy(language, "original")}>
=======
      <h3 id={`${id}-title`} className="text-lg font-bold" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
        {item[language].title}
      </h3>
      <section aria-label={copy(language, "original")}>
>>>>>>> codex/parallel-integration-20261227
        <p className="zikr-text whitespace-pre-line leading-relaxed" lang="ar" dir="rtl">
          {item.ar.hadeeth}
        </p>
      </section>
      {language === "en" && (
<<<<<<< HEAD
        <section className="daily-reading-quotation" aria-label={copy(language, "translation")}>
=======
        <section aria-label={copy(language, "translation")}>
>>>>>>> codex/parallel-integration-20261227
          <p className="whitespace-pre-line leading-relaxed" lang="en" dir="ltr">
            {item.en.hadeeth}
          </p>
        </section>
      )}
<<<<<<< HEAD
      <section aria-labelledby={`${id}-explanation`} className="daily-reading-insight space-y-3">
        <h4 id={`${id}-explanation`} className="flex items-center gap-2 text-title font-bold">
          <Lightbulb size={19} aria-hidden="true" />
=======
      <p className="text-sm text-muted-foreground">
        {copy(language, "assessment")}: {item[language].grade}
      </p>
      <section aria-labelledby={`${id}-explanation`} className="space-y-3 border-t border-border pt-4">
        <h4 id={`${id}-explanation`} className="text-title font-bold">
>>>>>>> codex/parallel-integration-20261227
          {copy(language, "explanation")}
        </h4>
        <p className="whitespace-pre-line leading-relaxed" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
          {item[language].explanation}
        </p>
      </section>
      <details className="daily-hadith-sources border-t border-border pt-4">
        <summary className="min-h-11 cursor-pointer rounded-lg py-3 font-bold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring">
          {copy(language, "source")}
        </summary>
        <div className="space-y-4 pt-3 text-sm">
          <p lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
            {item[language].attribution}
          </p>
          <p>
            {copy(language, item.collection)} <bdi>{item.number}</bdi>
          </p>
          <p lang="ar" dir="rtl" className="whitespace-pre-line">
            {item.reference}
          </p>
          <p>{copy(language, "snapshot", { date: state.pack.reviewedOn })}</p>
          {(["ar", "en"] as const).map((locale) => (
            <p key={locale}>
              {copy(language, "edition", {
                language: copy(language, locale === "ar" ? "arabic" : "english"),
                version: state.pack!.publisherVersions[locale].version,
              })}
            </p>
          ))}
          <div className="flex flex-wrap gap-2">
            <a className="daily-hadith-source-link" href={item.sourceUrl.replace("/en/", `/${language}/`)}>
<<<<<<< HEAD
              <ExternalLink size={15} aria-hidden="true" />
=======
>>>>>>> codex/parallel-integration-20261227
              {copy(language, "sourceLink")}
            </a>
            <a className="daily-hadith-source-link" href={item.collectionUrl}>
              {copy(language, "referenceLink")}
            </a>
            <a className="daily-hadith-source-link" href={state.pack.termsUrl}>
              {copy(language, "terms")}
            </a>
          </div>
          <details>
            <summary className="min-h-11 cursor-pointer rounded-lg py-3 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring">
              {copy(language, "notice")}
            </summary>
            {(["ar", "en"] as const).map((locale) => (
              <p key={locale} lang="en" dir="ltr" className="whitespace-pre-line break-words py-3">
                {state.pack!.publisherVersions[locale].notice}
              </p>
            ))}
          </details>
        </div>
      </details>
    </article>
  );
}
