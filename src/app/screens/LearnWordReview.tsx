import { useEffect, useId, useMemo, useRef, useState } from "react";
import { HomeCard } from "../components/HomeCard";
import { QuranWordQuizChoices } from "../components/QuranWordQuizChoices";
import { QuranWordQuizContext } from "../components/QuranWordQuizContext";
import { Button } from "../components/ui/button";
import { QURAN_WORD_MEANING_SOURCE } from "../content/quranWordMeanings";
import { getSurahDisplayName } from "../content/surahInfo";
import { formatDisplayDate, formatNumerals } from "../formatting";
import { useNow } from "../hooks/useNow";
import { t } from "../i18n";
import { wordReviewT } from "../i18n/wordReview";
import {
  getQuranWordReviewQuestion,
  getQuranWordReviewSession,
  readQuranWordReviewHistory,
  submitQuranWordReview,
  subscribeQuranWordReviews,
} from "../learning/quranWordReviewStore";
import { dateFromProgressDayKey } from "../progress";
import type { AppLanguage } from "../types";

export function LearnWordReview({ language }: { language: AppLanguage }) {
  const id = useId();
  const tick = useNow();
  const [history, setHistory] = useState(readQuranWordReviewHistory);
  const session = useMemo(() => getQuranWordReviewSession(history, tick), [history, tick]);
  const [openDay, setOpenDay] = useState<string>();
  const [draft, setDraft] = useState<{ key: string; choice: number }>();
  const [feedback, setFeedback] = useState<{ wordId: string; choice: number }>();
  const [pending, setPending] = useState(false);
  const [changed, setChanged] = useState(false);
  const actionHeading = useRef<HTMLHeadingElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const open = openDay === session.day;
  const target = session.due[0];
  const key = target ? JSON.stringify([session.day, target.wordId, target.occurrence]) : "";
  const choice = draft?.key === key ? draft.choice : undefined;
  const result = open && feedback && history.first.has(feedback.wordId) ? feedback : undefined;
  const question = getQuranWordReviewQuestion(result?.wordId ?? target?.wordId ?? "");
  const reviewing = open && (result || target);
  const hasSummary = session.practiced > 0;
  const nextDue = session.nextDue
    ? formatDisplayDate(dateFromProgressDayKey(session.nextDue), language, "gregorian", 0, false)
    : undefined;

  useEffect(() => {
    const sync = () => {
      setHistory(readQuranWordReviewHistory());
    };
    const unsubscribe = subscribeQuranWordReviews(sync);
    sync();
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (actionHeading.current ?? heading.current)?.focus();
  }, [changed, open, result, target?.wordId]);

  function start() {
    moveFocus.current = true;
    setFeedback(undefined);
    setChanged(false);
    setOpenDay(session.day);
  }

  function leave() {
    moveFocus.current = true;
    setOpenDay(undefined);
    setFeedback(undefined);
    setDraft(undefined);
    setChanged(false);
  }

  async function submit() {
    if (!target || choice === undefined || pending) return;
    setPending(true);
    try {
      const saved = await submitQuranWordReview(session.day, target, choice);
      setDraft(undefined);
      if (saved.status === "stale") {
        moveFocus.current = true;
        setHistory(readQuranWordReviewHistory());
        setChanged(true);
        return;
      }
      moveFocus.current = true;
      setFeedback({ wordId: target.wordId, choice: saved.choice });
      setChanged(false);
    } finally {
      setPending(false);
    }
  }

  if (!target && !result && !hasSummary && !changed) return null;

  return (
    <HomeCard
      aria-labelledby={id}
      data-testid="learn-word-review"
      elevation="flat"
      padding="md"
      className="my-4 max-w-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} ref={heading} tabIndex={-1} className="text-title font-bold">
          {wordReviewT(language, "reviewWords")}
        </h2>
        {reviewing && (
          <Button variant="outline" className="min-h-11" onClick={leave} disabled={pending}>
            {wordReviewT(language, "reviewLeave")}
          </Button>
        )}
      </div>
      {changed && (
        <p role="status" className="mt-2 text-sm">
          {wordReviewT(language, "reviewChanged")}
        </p>
      )}
      {session.temporary && (
        <p role="status" className="mt-2 text-sm">
          {wordReviewT(language, "reviewTemporary")}
        </p>
      )}
      {!reviewing && (
        <div className="mt-3 space-y-3">
          {hasSummary && (
            <p className="font-semibold">
              {wordReviewT(language, "reviewPracticed", { count: formatNumerals(session.practiced, language) })}
            </p>
          )}
          {target ? (
            <>
              {!hasSummary && <p className="text-sm">{wordReviewT(language, "reviewDue")}</p>}
              <Button className="min-h-11" onClick={start}>
                {wordReviewT(language, "reviewWords")}
              </Button>
            </>
          ) : (
            <p>
              {nextDue
                ? wordReviewT(language, "reviewNextDate", { date: nextDue })
                : wordReviewT(language, "reviewNoNextDate")}
            </p>
          )}
        </div>
      )}
      {reviewing && question && (
        <div className="mt-4 min-w-0">
          {result ? (
            <HomeCard.SubSurface className="space-y-3 p-4">
              <h3 ref={actionHeading} tabIndex={-1} aria-describedby={`${id}-meaning`} className="font-bold">
                {t(language, result.choice === 0 ? "wordQuiz.correct" : "wordQuiz.meaning")}
              </h3>
              <p id={`${id}-meaning`} className="break-words text-lg font-semibold leading-relaxed">
                <bdi lang="ar">{question.word}</bdi>
                {" · "}
                {question.options[0]![language]}
              </p>
              <p className="text-sm">
                {wordReviewT(language, "reviewSource")}{" "}
                <a href={QURAN_WORD_MEANING_SOURCE.url} className="underline underline-offset-4">
                  {language === "ar" ? QURAN_WORD_MEANING_SOURCE.nameArabic : QURAN_WORD_MEANING_SOURCE.nameEnglish}
                </a>
              </p>
              <Button
                className="min-h-11"
                onClick={() => {
                  moveFocus.current = true;
                  setFeedback(undefined);
                }}
              >
                {wordReviewT(language, "reviewContinue")}
              </Button>
            </HomeCard.SubSurface>
          ) : (
            <ReviewQuestion
              id={id}
              language={language}
              question={question}
              occurrence={target!.occurrence}
              selected={choice}
              pending={pending}
              heading={actionHeading}
              onSelect={(choice) => setDraft({ key, choice })}
              onSubmit={() => void submit()}
            />
          )}
        </div>
      )}
    </HomeCard>
  );
}

function ReviewQuestion({
  id,
  language,
  question,
  occurrence,
  selected,
  pending,
  heading,
  onSelect,
  onSubmit,
}: {
  id: string;
  language: AppLanguage;
  question: NonNullable<ReturnType<typeof getQuranWordReviewQuestion>>;
  occurrence: number;
  selected?: number;
  pending: boolean;
  heading: React.RefObject<HTMLHeadingElement>;
  onSelect: (choice: number) => void;
  onSubmit: () => void;
}) {
  const [surah, ayah] = question.verseKey.split(":");
  const [before, after] = t(language, "wordQuiz.prompt", { word: "{word}" }).split("{word}");
  const choices = question.options.map((_, index) => (index + question.page + occurrence) % question.options.length);
  return (
    <form
      aria-labelledby={`${id}-question`}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <h3 id={`${id}-question`} ref={heading} tabIndex={-1} className="text-center font-bold leading-relaxed">
        {before}
        <bdi lang="ar">{question.word}</bdi>
        {after}
      </h3>
      <p id={`${id}-reference`} className="text-center text-sm">
        {t(language, "wordQuiz.reference", {
          surah: getSurahDisplayName(surah!, language),
          ayah: formatNumerals(Number(ayah), language),
        })}
      </p>
      <QuranWordQuizContext id={`${id}-context`} ayahText={question.ayahText} word={question.word} />
      <fieldset
        aria-labelledby={`${id}-question`}
        aria-describedby={`${id}-reference ${id}-context`}
        disabled={pending}
        className="min-w-0"
      >
        <QuranWordQuizChoices
          name={id}
          language={language}
          choices={choices}
          options={question.options}
          selected={selected}
          onSelect={onSelect}
        />
      </fieldset>
      <Button type="submit" className="mt-3 min-h-11 w-full" disabled={selected === undefined || pending}>
        {t(language, "wordQuiz.check")}
      </Button>
    </form>
  );
}
