import { lazy, Suspense, useEffect, useId, useState } from "react";
import { dailyLearningCT as copy } from "../i18n/dailyLearningC";
import {
  loadDailyHadithPack,
  resolveDailyHadith,
  type DailyHadithPack,
  type DailyHadithTarget,
} from "../learning/dailyLearningHadith";
import type { AppLanguage, TextSizeOption } from "../types";
import { Button } from "./ui/button";
import { BookOpen, Copy, Share2, ExternalLink, ChevronDown } from "./icons";
import { IslamicContentCard } from "./IslamicContentCard";

import { learningT } from "../i18n/learning";
const HadithShareStudio = lazy(() =>
  import("./CollectionShareModal").then((m) => ({ default: m.CollectionShareModal })),
);

/** Content-only reader for the dedicated Learn reading page. */
export function DailyHadithReading({
  language,
  target,
  textSize,
}: {
  language: AppLanguage;
  target: DailyHadithTarget;
  textSize?: TextSizeOption;
}) {
  const id = useId();
  const [state, setState] = useState<{ pack?: DailyHadithPack; failed?: boolean }>({});
  const [attempt, setAttempt] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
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
    <>
      <IslamicContentCard
        as="article"
        variant="reading"
        className="daily-hadith-reading space-y-5"
        aria-labelledby={`${id}-title`}
        data-testid="daily-hadith-reading"
      >
        <header className="daily-reading-hero">
          <div className="daily-reading-mark" aria-hidden="true">
            <BookOpen size={22} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="daily-reading-meta">
              <p className="daily-reading-eyebrow">
                {copy(language, item.collection)} · <bdi>{item.number}</bdi>
              </p>
              <div
                className="daily-reading-assessment"
                data-grade-authority={item.gradeAuthority}
                role="group"
                aria-label={`${item[language].grade} · ${copy(language, "assessment")}`}
              >
                <p className="daily-reading-badge">{item[language].grade}</p>
                <span className="daily-reading-assessment-source">{copy(language, "assessment")}</span>
              </div>
            </div>
            <h2
              id={`${id}-title`}
              className="daily-reading-title text-lg font-bold"
              lang={language}
              dir={language === "ar" ? "rtl" : "ltr"}
            >
              {item[language].title}
            </h2>
          </div>
        </header>
        <section
          className="daily-reading-quotation"
          aria-label={copy(language, "original")}
          data-section-label={copy(language, "original")}
        >
          <p data-text-size={textSize} className="learn-prose whitespace-pre-line" lang="ar" dir="rtl">
            {item.ar.hadeeth}
          </p>
        </section>
        {language === "en" && (
          <section
            className="daily-reading-quotation"
            aria-label={copy(language, "translation")}
            data-section-label={copy(language, "translation")}
          >
            <p data-text-size={textSize} className="learn-prose whitespace-pre-line" lang="en" dir="ltr">
              {item.en.hadeeth}
            </p>
          </section>
        )}
        <div className="learn-passage-actions" role="group" aria-label={item[language].title}>
          <Button
            variant="ghost"
            className="learn-passage-action"
            onClick={async () => {
              try {
                if (!navigator.clipboard?.writeText) {
                  setCopyStatus(copy(language, "copyUnavailable"));
                  return;
                }
                await navigator.clipboard.writeText(`${item[language].hadeeth}\n${item.reference}\n${item.sourceUrl}`);
                setCopyStatus(learningT(language, "copiedPassage"));
              } catch {
                setCopyStatus(copy(language, "copyUnavailable"));
              }
            }}
          >
            <Copy aria-hidden="true" size={16} />
            {learningT(language, "copyPassage")}
          </Button>
          <Button variant="ghost" className="learn-passage-action" onClick={() => setSharing(true)}>
            <Share2 aria-hidden="true" size={16} />
            {learningT(language, "sharePassage")}
          </Button>
        </div>
        <p role="status" className="text-sm text-muted-foreground">
          {copyStatus}
        </p>
        <section aria-labelledby={`${id}-explanation`} className="daily-reading-insight space-y-3">
          <h3 id={`${id}-explanation`} className="flex items-center gap-2 text-title font-bold">
            {copy(language, "explanation")}
          </h3>
          <p
            data-text-size={textSize}
            className="learn-prose whitespace-pre-line"
            lang={language}
            dir={language === "ar" ? "rtl" : "ltr"}
          >
            {item[language].explanation}
          </p>
        </section>
        <details className="daily-hadith-sources border-t border-border pt-4">
          <summary className="min-h-11 cursor-pointer rounded-lg py-3 font-bold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring">
            <BookOpen aria-hidden="true" size={20} />
            {copy(language, "source")}
            <ChevronDown aria-hidden="true" size={20} />
          </summary>
          <div className="space-y-4 pt-3 text-sm">
            <p lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
              {item[language].title}
            </p>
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
                <ExternalLink size={15} aria-hidden="true" />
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
      </IslamicContentCard>
      {sharing && (
        <Suspense fallback={null}>
          <HadithShareStudio
            open
            onClose={() => setSharing(false)}
            collectionTitle={copy(language, "hadith")}
            language={language}
            items={[]}
            single
            contentAlignment="center"
            initialMeaning={language === "en"}
            shareUrl={window.location.href}
            shareItems={[
              {
                id: item.id,
                compactText: true,
                arabicText: item.ar.hadeeth,
                translation: item.en.hadeeth,
                sourceReference: item.reference,
                language,
                hideRepetition: true,
              },
            ]}
          />
        </Suspense>
      )}
    </>
  );
}
