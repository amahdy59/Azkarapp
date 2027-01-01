import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "../components/ui/button";
import { HomeCard } from "../components/HomeCard";
import { QuranWordQuizChoices, quranWordChoiceLabel } from "../components/QuranWordQuizChoices";
import { QuranWordQuizContext } from "../components/QuranWordQuizContext";
import { ArrowNext, BookOpen, Check, Info } from "../components/icons";
import { QURAN_WORD_MEANING_SOURCE } from "../content/quranWordMeanings";
import { getDailyQuranWordQuestions, QURAN_WORD_DAILY_QUESTION_COUNT } from "../content/quranWordQuiz";
import { getSurahDisplayName } from "../content/surahInfo";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import {
  getQuranWordQuizSessionSnapshot,
  hasSavedQuranWordRound,
  readQuranWordAnswers,
  subscribeQuranWordAnswers,
  submitQuranWordAnswer,
  type QuranWordQuizSession,
} from "../learning/quranWordQuizStore";
import type { AppLanguage } from "../types";
import vocabularyArt from "../../assets/achievements/vocabulary.webp";
import { playQuizCorrectFeedback } from "../hooks/useQuizFeedback";

export function HomeQuranWordQuiz({
  day,
  language,
  onGlass,
  onOpenAyah,
  onOpenProgress,
  recognizeAchievements,
}: {
  day: string;
  language: AppLanguage;
  onGlass: boolean;
  onOpenAyah: (page: number, verseKey: string) => void;
  onOpenProgress?: () => void;
  recognizeAchievements: boolean;
}) {
  const id = useId();
  const [selected, setSelected] = useState<number>();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [summaryRequested, setShowSummary] = useState(
    () => readQuranWordAnswers(day).filter(Boolean).length === QURAN_WORD_DAILY_QUESTION_COUNT,
  );
  const [pending, setPending] = useState(false);
  const [showSaveError, setShowSaveError] = useState(false);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const promptRef = useRef<HTMLLegendElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef(false);
  const snapshot = useSyncExternalStore(
    subscribeQuranWordAnswers,
    () => getQuranWordQuizSessionSnapshot(day),
    () => "",
  );
  const session = useMemo(() => (snapshot ? (JSON.parse(snapshot) as QuranWordQuizSession) : undefined), [snapshot]);
  const answers = session?.answers ?? [];
  const questions = useMemo(() => getDailyQuranWordQuestions(day), [day]);
  const daily = questions[questionIndex]!;
  const question = daily.question;
  const choices = daily.choices;
  const answer = answers[questionIndex];
  const completedCount = answers.filter(Boolean).length;
  const correctCount = answers.filter((entry) => entry?.choice === 0).length;
  const roundComplete = completedCount === QURAN_WORD_DAILY_QUESTION_COUNT;
  const showSummary = roundComplete && summaryRequested;
  const showBadge = showSummary && recognizeAchievements && hasSavedQuranWordRound(day);
  const unansweredAfter = questions.findIndex((_, index) => index > questionIndex && !answers[index]);
  const nextIndex = unansweredAfter >= 0 ? unansweredAfter : questions.findIndex((_, index) => !answers[index]);
  const [surah, ayah] = question.verseKey.split(":");
  const [promptStart, promptEnd] = t(language, "wordQuiz.prompt", { word: "{word}" }).split("{word}");
  const reference = t(language, "wordQuiz.reference", {
    surah: getSurahDisplayName(surah!, language),
    ayah: formatNumerals(Number(ayah), language),
  });

  function goToQuestion(nextIndex: number) {
    if (pending || !questions[nextIndex] || (nextIndex === questionIndex && !showSummary)) return;
    pendingFocus.current = true;
    setShowSummary(false);
    setQuestionIndex(nextIndex);
    setSelected(undefined);
    setShowSaveError(false);
  }

  useEffect(() => {
    if (!pendingFocus.current) return;
    const target = showSummary ? summaryRef.current : answer ? resultRef.current : promptRef.current;
    if (!target) return;
    pendingFocus.current = false;
    target.focus();
  }, [answer, questionIndex, showSummary]);

  async function checkAnswer() {
    if (selected === undefined || pending || answer) return;
    setPending(true);
    setShowSaveError(false);
    pendingFocus.current = true;
    try {
      await submitQuranWordAnswer(day, question.verseKey, selected, false, questionIndex);
      if (!readQuranWordAnswers(day)[questionIndex]) {
        pendingFocus.current = false;
        setShowSaveError(true);
      } else if (selected === 0) {
        playQuizCorrectFeedback();
      }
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
      className="home-quran-word-quiz relative min-w-0 overflow-hidden py-4 sm:p-6"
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
        {!showSummary && !answer && (
          <p id={`${id}-reference`} className="text-xs leading-relaxed">
            {reference}
          </p>
        )}
      </div>
      <div
        className="mt-2 flex min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-1"
        role="group"
        aria-label={t(language, "wordQuiz.navigation")}
      >
        <span
          id={`${id}-progress`}
          className={onGlass ? "text-xs text-on-media-muted" : "text-xs text-muted-foreground"}
        >
          {showSummary
            ? t(language, "wordQuiz.roundComplete")
            : t(language, "wordQuiz.progress", {
                current: formatNumerals(questionIndex + 1, language),
                total: formatNumerals(QURAN_WORD_DAILY_QUESTION_COUNT, language),
              })}
        </span>
        <div className="home-quran-word-quiz-steps flex max-w-full flex-wrap items-center justify-center">
          <span id={`${id}-answered`} hidden>
            {t(language, "wordQuiz.answered")}
          </span>
          {questions.map(({ question }, index) => {
            const completed = Boolean(answers[index]);
            return (
              <button
                key={question.verseKey}
                type="button"
                aria-label={t(language, "wordQuiz.goToQuestion", {
                  current: formatNumerals(index + 1, language),
                })}
                aria-current={!showSummary && index === questionIndex ? "step" : undefined}
                aria-disabled={pending || undefined}
                aria-describedby={completed ? `${id}-answered` : undefined}
                data-completed={completed || undefined}
                onClick={() => goToQuestion(index)}
                className={`relative flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                  !showSummary && index === questionIndex
                    ? "border-primary bg-primary text-primary-foreground"
                    : completed
                      ? "border-success/50 bg-success/10 text-success"
                      : onGlass
                        ? "border-white/25 text-on-media-muted hover:bg-on-media-surface/50"
                        : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                {formatNumerals(index + 1, language)}
                {completed && <Check size={11} aria-hidden="true" className="absolute end-1 top-1" />}
              </button>
            );
          })}
        </div>
      </div>
      {!showSummary &&
        (!answer ? (
          <form
            className="mt-3"
            onSubmit={(event) => {
              event.preventDefault();
              void checkAnswer();
            }}
          >
            <fieldset
              aria-describedby={`${id}-context ${id}-reference`}
              disabled={pending}
              className={`home-quran-word-quiz-fieldset min-w-0 border-0 p-0 ${onGlass ? "[&_strong]:text-on-media-accent" : "[&_strong]:text-primary"}`}
            >
              <legend
                ref={promptRef}
                tabIndex={-1}
                aria-describedby={`${id}-progress`}
                className="mx-auto block max-w-full text-center font-extrabold leading-relaxed"
                data-testid="word-quiz-question"
              >
                {promptStart}
                <bdi lang="ar" className="font-bold">
                  {question.word}
                </bdi>
                {promptEnd}
              </legend>
              <div className="home-quran-word-quiz-context mt-1 text-center">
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
            <div className="home-quran-word-quiz-actions mt-2 flex flex-wrap items-center justify-center gap-2">
              <Button
                type="submit"
                className="min-w-0 flex-1 disabled:bg-card disabled:text-muted-foreground disabled:opacity-100"
                disabled={selected === undefined || pending}
              >
                {t(language, "wordQuiz.check")}
              </Button>
            </div>
            {showSaveError && (
              <p role="status" className="mt-2 text-sm">
                {t(language, "wordQuiz.questionChanged")}
              </p>
            )}
          </form>
        ) : (
          <div className="home-quran-word-quiz-feedback mt-3 space-y-3">
            <h3
              ref={resultRef}
              tabIndex={-1}
              aria-describedby={`${id}-meaning`}
              className={`flex items-center gap-2 text-sm font-bold ${answer.choice === 0 ? "text-success" : "text-primary"}`}
            >
              {answer.choice === 0 ? <Check size={18} aria-hidden="true" /> : <Info size={18} aria-hidden="true" />}
              {t(language, answer.choice === 0 ? "wordQuiz.correct" : "wordQuiz.reviewMeaning")}
            </h3>
            <div id={`${id}-meaning`} className="home-quran-word-quiz-meaning">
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
              <p className="text-sm text-muted-foreground">
                {t(language, "wordQuiz.chosen", {
                  answer: quranWordChoiceLabel(question.options[answer.choice]![language], language),
                })}
              </p>
            )}
            <Button
              type="button"
              className="w-full"
              disabled={pending}
              onClick={() => {
                if (roundComplete) {
                  pendingFocus.current = true;
                  setShowSummary(true);
                } else goToQuestion(nextIndex);
              }}
            >
              {t(language, roundComplete ? "wordQuiz.seeSummary" : "wordQuiz.nextQuestion")}
              <ArrowNext size={18} aria-hidden="true" />
            </Button>
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="min-h-11 px-0 text-xs"
                aria-label={`${t(language, "wordQuiz.openAyah")} · ${reference}`}
                onClick={() => onOpenAyah(question.page, question.verseKey)}
              >
                <BookOpen size={15} aria-hidden="true" />
                {reference}
              </Button>
              <a
                href={QURAN_WORD_MEANING_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full border border-current/20 px-3 text-xs focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                {t(language, "wordQuiz.sourceShort")}
                <span className="sr-only">{t(language, "wordQuiz.newTab")}</span>
              </a>
            </div>
          </div>
        ))}
      {roundComplete && showSummary && (
        <section
          className={`mt-3 flex items-center gap-3 rounded-2xl border px-3 py-2.5 ${
            onGlass
              ? "border-primary/40 bg-on-media-surface/50 text-on-media"
              : "border-primary/30 bg-primary/10 text-foreground"
          }`}
          data-testid="word-quiz-round-summary"
          aria-labelledby={`${id}-summary`}
        >
          {showBadge && <img src={vocabularyArt} alt="" width={44} height={44} className="shrink-0" />}
          <div className="min-w-0">
            <h3 ref={summaryRef} tabIndex={-1} id={`${id}-summary`} className="font-extrabold text-primary">
              {t(language, showBadge ? "wordQuiz.roundBadge" : "wordQuiz.roundComplete")}
            </h3>
            <p className={onGlass ? "text-sm text-on-media-muted" : "text-sm text-muted-foreground"}>
              {t(language, "wordQuiz.roundScore", {
                correct: formatNumerals(correctCount, language),
                total: formatNumerals(QURAN_WORD_DAILY_QUESTION_COUNT, language),
              })}
            </p>
            {showBadge && onOpenProgress && (
              <Button variant="ghost" className="min-h-11 px-0" onClick={onOpenProgress}>
                {t(language, "wordQuiz.viewAchievements")}
              </Button>
            )}
          </div>
        </section>
      )}
    </HomeCard>
  );
}
