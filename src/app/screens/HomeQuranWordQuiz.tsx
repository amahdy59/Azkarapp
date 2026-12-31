import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "../components/ui/button";
import { HomeCard } from "../components/HomeCard";
import { QuranWordQuizChoices, quranWordChoiceLabel } from "../components/QuranWordQuizChoices";
import { QuranWordQuizContext } from "../components/QuranWordQuizContext";
import { BookOpen } from "../components/icons";
import { QURAN_WORD_MEANING_SOURCE } from "../content/quranWordMeanings";
import { getDailyQuranWordQuestions, QURAN_WORD_DAILY_QUESTION_COUNT } from "../content/quranWordQuiz";
import { getSurahDisplayName } from "../content/surahInfo";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import {
  getQuranWordQuizSessionSnapshot,
  readQuranWordAnswers,
  subscribeQuranWordAnswers,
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
  const [questionIndex, setQuestionIndex] = useState(0);
  const [showNextQuestion, setShowNextQuestion] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState(false);
  const [showSaveError, setShowSaveError] = useState(false);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const focusResult = useRef(false);
  const snapshot = useSyncExternalStore(
    subscribeQuranWordAnswers,
    () => getQuranWordQuizSessionSnapshot(day),
    () => "",
  );
  const session = useMemo(() => (snapshot ? JSON.parse(snapshot) : undefined), [snapshot]);
  const answers = session?.answers ?? [];
  const daily = getDailyQuranWordQuestions(day)[questionIndex]!;
  const question = daily.question;
  const choices = daily.choices;
  const answer = answers[questionIndex];
  const [surah, ayah] = question.verseKey.split(":");
  const [promptStart, promptEnd] = t(language, "wordQuiz.prompt", { word: "{word}" }).split("{word}");
  const reference = t(language, "wordQuiz.reference", {
    surah: getSurahDisplayName(surah!, language),
    ayah: formatNumerals(Number(ayah), language),
  });

  function goToQuestion(index: number) {
    const nextIndex = Math.max(0, Math.min(index, QURAN_WORD_DAILY_QUESTION_COUNT - 1));
    setQuestionIndex(nextIndex);
    setSelected(undefined);
    setShowNextQuestion(false);
    setExpanded(false);
    setShowSaveError(false);
  }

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
      await submitQuranWordAnswer(day, question.verseKey, selected, showNextQuestion, questionIndex);
      if (!readQuranWordAnswers(day)[questionIndex]) {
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
      className="home-quran-word-quiz relative min-w-0 overflow-hidden px-[clamp(12px,4vw,16px)] py-4 sm:p-6"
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
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {t(language, "wordQuiz.progress", {
            current: formatNumerals(questionIndex + 1, language),
            total: formatNumerals(QURAN_WORD_DAILY_QUESTION_COUNT, language),
          })}
        </p>
        <nav
          className="order-last flex w-full flex-wrap items-center justify-center gap-1.5"
          aria-label={t(language, "wordQuiz.navigation")}
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="min-h-11 max-w-20 whitespace-normal px-2 text-xs"
            disabled={questionIndex === 0}
            onClick={() => goToQuestion(questionIndex - 1)}
          >
            {t(language, "wordQuiz.previousQuestion")}
          </Button>
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-1" role="group">
            {Array.from({ length: QURAN_WORD_DAILY_QUESTION_COUNT }, (_, index) => {
              const completed = Boolean(answers[index]);
              return (
                <button
                  key={index}
                  type="button"
                  aria-label={t(language, "wordQuiz.goToQuestion", {
                    current: formatNumerals(index + 1, language),
                  })}
                  aria-current={index === questionIndex ? "step" : undefined}
                  data-completed={completed || undefined}
                  onClick={() => goToQuestion(index)}
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                    index === questionIndex
                      ? "border-primary bg-primary text-primary-foreground"
                      : completed
                        ? "border-success/50 bg-success/10 text-success"
                        : onGlass
                          ? "border-white/25 text-on-media-muted hover:bg-on-media-surface/50"
                          : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {formatNumerals(index + 1, language)}
                </button>
              );
            })}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="min-h-11 max-w-20 whitespace-normal px-2 text-xs"
            disabled={questionIndex === QURAN_WORD_DAILY_QUESTION_COUNT - 1}
            onClick={() => goToQuestion(questionIndex + 1)}
          >
            {t(language, "wordQuiz.nextQuestionShort")}
          </Button>
        </nav>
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
              className="mx-auto block max-w-full text-center text-[clamp(.72rem,3.6vw,1.125rem)] font-extrabold leading-relaxed"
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
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => goToQuestion(questionIndex + 1)}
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
          <div className="home-quran-word-quiz-feedback space-y-3">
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
            <div id={`${id}-meaning`} className="home-quran-word-quiz-meaning text-center">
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
              className="w-full"
              size="sm"
              onClick={() => onOpenAyah(question.page, question.verseKey)}
            >
              {t(language, "wordQuiz.openAyah")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              size="sm"
              disabled={questionIndex === QURAN_WORD_DAILY_QUESTION_COUNT - 1}
              onClick={() => goToQuestion(questionIndex + 1)}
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
          </div>
        </div>
      )}
    </HomeCard>
  );
}
