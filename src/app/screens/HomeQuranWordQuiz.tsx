import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "../components/ui/button";
import { HomeCard } from "../components/HomeCard";
import { QuranWordQuizChoices, quranWordChoiceLabel } from "../components/QuranWordQuizChoices";
import { QuranWordQuizContext } from "../components/QuranWordQuizContext";
import { BookOpen } from "../components/icons";
import { QURAN_WORD_MEANING_SOURCE } from "../content/quranWordMeanings";
import { getDailyQuranWordQuestion, QURAN_WORD_QUIZ_DECK } from "../content/quranWordQuiz";
import { getSurahDisplayName } from "../content/surahInfo";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import {
  getQuranWordAnswerSnapshot,
  readQuranWordAnswer,
  subscribeQuranWordAnswers,
  type QuranWordAnswer,
  submitQuranWordAnswer,
} from "../learning/quranWordQuizStore";
import type { AppLanguage } from "../types";
import { playQuizCorrectFeedback } from "../hooks/useQuizFeedback";

export function HomeQuranWordQuiz({
  day,
  language,
  onGlass,
  onOpenAyah,
}: {
  day: string;
  language: AppLanguage;
  onGlass: boolean;
  onOpenAyah: (page: number, verseKey: string) => void;
}) {
  const id = useId();
  const [selected, setSelected] = useState<number>();
  const [questionOffset, setQuestionOffset] = useState(0);
  const [showNextQuestion, setShowNextQuestion] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState(false);
  const [showSaveError, setShowSaveError] = useState(false);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const focusResult = useRef(false);
  const snapshot = useSyncExternalStore(
    subscribeQuranWordAnswers,
    () => getQuranWordAnswerSnapshot(day),
    () => "",
  );
  const answer = useMemo(() => (snapshot ? (JSON.parse(snapshot) as QuranWordAnswer) : undefined), [snapshot]);
  const daily = getDailyQuranWordQuestion(day);
  const activeAnswer = showNextQuestion ? undefined : answer;
  const question =
    QURAN_WORD_QUIZ_DECK.find(({ verseKey }) => verseKey === activeAnswer?.verseKey) ??
    QURAN_WORD_QUIZ_DECK[
      (QURAN_WORD_QUIZ_DECK.indexOf(daily.question) + questionOffset) % QURAN_WORD_QUIZ_DECK.length
    ]!;
  const choices = [0, 1, 2].map((choice) => (choice + questionOffset) % 3);
  const [surah, ayah] = question.verseKey.split(":");
  const [promptStart, promptEnd] = t(language, "wordQuiz.prompt", { word: "{word}" }).split("{word}");
  const reference = t(language, "wordQuiz.reference", {
    surah: getSurahDisplayName(surah!, language),
    ayah: formatNumerals(Number(ayah), language),
  });

  useEffect(() => {
    if (!expanded || !answer || !focusResult.current) return;
    focusResult.current = false;
    resultRef.current?.focus();
  }, [answer, expanded]);

  async function checkAnswer() {
    if (selected === undefined || pending || (answer && !showNextQuestion)) return;
    setPending(true);
    setShowSaveError(false);
    focusResult.current = true;
    setExpanded(true);
    try {
      await submitQuranWordAnswer(day, question.verseKey, selected, showNextQuestion);
      if (!readQuranWordAnswer(day)) {
        focusResult.current = false;
        setShowSaveError(true);
      } else if (selected === 0) {
        playQuizCorrectFeedback();
      }
      setShowNextQuestion(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <HomeCard
      aria-labelledby={id}
      onGlass={onGlass}
      elevation="flat"
      padding="none"
      data-testid="home-quran-word-quiz"
      className="relative min-w-0 overflow-hidden px-[clamp(12px,4vw,16px)] py-4 sm:p-6"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/30 via-primary to-primary/30" />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1">
        <h2 id={id} className="flex items-center gap-2 text-sm font-semibold">
          <span
            className={`flex size-8 items-center justify-center rounded-xl ${onGlass ? "bg-on-media-surface text-on-media-accent" : "bg-primary/10 text-primary"}`}
          >
            <BookOpen aria-hidden="true" size={17} />
          </span>
          {t(language, "wordQuiz.title")}
        </h2>
        {!answer && (
          <p id={`${id}-reference`} className="text-xs leading-relaxed">
            {reference}
          </p>
        )}
        {answer && !showNextQuestion && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={expanded}
            aria-controls={`${id}-result`}
            onClick={() => setExpanded((previous) => !previous)}
          >
            {t(language, expanded ? "wordQuiz.hideAnswer" : "wordQuiz.showAnswer")}
          </Button>
        )}
      </div>
      {!answer || showNextQuestion ? (
        <form
          className="mt-5"
          onSubmit={(event) => {
            event.preventDefault();
            void checkAnswer();
          }}
        >
          <fieldset
            aria-describedby={`${id}-context ${id}-reference`}
            disabled={pending}
            className={`min-w-0 rounded-3xl border p-3 sm:p-4 ${onGlass ? "border-white/20 bg-on-media-surface/40 [&_strong]:text-on-media-accent" : "border-border/70 bg-muted/45 [&_strong]:text-primary"}`}
          >
            <legend
              className="mx-auto block max-w-full whitespace-nowrap text-center text-[clamp(.72rem,3.6vw,1.125rem)] font-extrabold leading-relaxed"
              data-testid="word-quiz-question"
            >
              {promptStart}
              <bdi lang="ar" className="font-bold">
                {question.word}
              </bdi>
              {promptEnd}
            </legend>
            <div className="mt-2 rounded-2xl px-2 py-1 text-center">
              <QuranWordQuizContext id={`${id}-context`} ayahText={question.ayahText} word={question.word} />
            </div>
            <QuranWordQuizChoices
              name={id}
              language={language}
              choices={choices}
              options={question.options}
              selected={selected}
              onSelect={setSelected}
            />
          </fieldset>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <Button
              type="submit"
              className="min-w-0 flex-1 disabled:bg-card disabled:text-muted-foreground disabled:opacity-100"
              disabled={selected === undefined || pending}
            >
              {t(language, "wordQuiz.check")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => {
                setSelected(undefined);
                setQuestionOffset((value) => (value + 1) % QURAN_WORD_QUIZ_DECK.length);
              }}
              aria-label={t(language, "wordQuiz.refresh")}
            >
              {t(language, "wordQuiz.refresh")}
            </Button>
          </div>
          {showSaveError && (
            <p role="status" className="mt-2 text-sm">
              {t(language, "wordQuiz.questionChanged")}
            </p>
          )}
        </form>
      ) : (
        <div id={`${id}-result`} hidden={!expanded} className="mt-3">
          <HomeCard.SubSurface onGlass={onGlass} className="space-y-3 p-4">
            <div
              ref={resultRef}
              tabIndex={-1}
              aria-describedby={`${id}-meaning`}
              className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm font-extrabold ${
                answer.choice === 0
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-primary/25 bg-primary/10 text-primary"
              }`}
            >
              <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-current/10">
                {answer.choice === 0 ? "✓" : "?"}
              </span>
              {t(language, answer.choice === 0 ? "wordQuiz.correct" : "wordQuiz.meaning")}
            </div>
            {answer.choice === 0 && (
              <p role="status" className="text-sm font-semibold text-success">
                {t(language, "wordQuiz.encouragement")}
              </p>
            )}
            <div id={`${id}-meaning`} className="rounded-2xl bg-background/35 p-3 text-center">
              <p className="text-xs font-bold text-muted-foreground">{t(language, "wordQuiz.meaning")}</p>
              <p className="mt-1 break-words text-lg font-extrabold leading-relaxed">
                <bdi lang="ar" className="text-primary">
                  {question.word}
                </bdi>
                <span className="px-2 text-muted-foreground">·</span>
                {question.options[0]![language]}
              </p>
            </div>
            {answer.choice !== 0 && (
              <p className="text-sm">
                {t(language, "wordQuiz.chosen", {
                  answer: quranWordChoiceLabel(question.options[answer.choice]![language], language),
                })}
              </p>
            )}
            <p className="text-sm">{reference}</p>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              size="sm"
              onClick={() => onOpenAyah(question.page, question.verseKey)}
            >
              {t(language, "wordQuiz.openAyah")}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              size="sm"
              onClick={() => {
                setSelected(undefined);
                setExpanded(false);
                setShowNextQuestion(true);
                setQuestionOffset((value) => (value + 1) % QURAN_WORD_QUIZ_DECK.length);
              }}
            >
              {t(language, "wordQuiz.nextQuestion")}
            </Button>
            <p className="text-sm">
              {t(language, "wordQuiz.source")}{" "}
              <a
                href={QURAN_WORD_MEANING_SOURCE.url}
                className="underline underline-offset-4 focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                {language === "ar" ? QURAN_WORD_MEANING_SOURCE.nameArabic : QURAN_WORD_MEANING_SOURCE.nameEnglish}
              </a>
            </p>
          </HomeCard.SubSurface>
        </div>
      )}
    </HomeCard>
  );
}
