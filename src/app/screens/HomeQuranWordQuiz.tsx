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
  const question = QURAN_WORD_QUIZ_DECK.find(({ verseKey }) => verseKey === answer?.verseKey) ?? daily.question;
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
    if (selected === undefined || pending || answer) return;
    setPending(true);
    setShowSaveError(false);
    focusResult.current = true;
    setExpanded(true);
    try {
      await submitQuranWordAnswer(day, question.verseKey, selected);
      if (!readQuranWordAnswer(day)) {
        focusResult.current = false;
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
      className="min-w-0 px-[clamp(12px,4vw,16px)] py-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id={id} className="flex items-center gap-2 text-sm font-semibold">
          <BookOpen aria-hidden="true" className={onGlass ? "text-on-media-accent" : "text-primary"} size={17} />
          {t(language, "wordQuiz.title")}
        </h2>
        {!answer && (
          <p id={`${id}-reference`} className="text-xs leading-relaxed">
            {reference}
          </p>
        )}
        {answer && (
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
      {!answer ? (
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
            className={onGlass ? "min-w-0 [&_strong]:text-on-media-accent" : "min-w-0 [&_strong]:text-primary"}
          >
            <legend
              className="mx-auto max-w-full text-center text-sm font-bold leading-relaxed min-[360px]:text-lg min-[480px]:whitespace-nowrap"
              data-testid="word-quiz-question"
            >
              {promptStart}
              <bdi lang="ar" className="font-bold">
                {question.word}
              </bdi>
              {promptEnd}
            </legend>
            <QuranWordQuizContext id={`${id}-context`} ayahText={question.ayahText} word={question.word} />
            <QuranWordQuizChoices
              name={id}
              language={language}
              choices={daily.choices}
              options={question.options}
              selected={selected}
              onSelect={setSelected}
            />
          </fieldset>
          <Button
            type="submit"
            className="mt-3 w-full disabled:bg-card disabled:text-muted-foreground disabled:opacity-100"
            disabled={selected === undefined || pending}
          >
            {t(language, "wordQuiz.check")}
          </Button>
          {showSaveError && (
            <p role="status" className="mt-2 text-sm">
              {t(language, "wordQuiz.questionChanged")}
            </p>
          )}
        </form>
      ) : (
        <div id={`${id}-result`} hidden={!expanded} className="mt-3">
          <HomeCard.SubSurface onGlass={onGlass} className="space-y-3 p-4">
            <h3
              ref={resultRef}
              tabIndex={-1}
              aria-describedby={`${id}-meaning`}
              className="w-fit rounded-md text-sm font-bold"
            >
              {t(language, answer.choice === 0 ? "wordQuiz.correct" : "wordQuiz.meaning")}
            </h3>
            {answer.choice === 0 && (
              <p role="status" className="text-sm font-semibold text-success">
                {t(language, "wordQuiz.encouragement")}
              </p>
            )}
            <p id={`${id}-meaning`} className="break-words text-lg font-semibold leading-relaxed">
              <bdi lang="ar" className="font-bold">
                {question.word}
              </bdi>
              {" · "}
              {question.options[0]![language]}
            </p>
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
          <p data-testid="word-quiz-ikhlas" className="mt-3 text-sm leading-relaxed">
            <strong className="inline-block rounded-full border border-border-control bg-card px-2.5 py-0.5 text-xs text-foreground">
              {t(language, "wordQuiz.ikhlasLabel")}
            </strong>{" "}
            {t(language, "wordQuiz.ikhlas")}
          </p>
        </div>
      )}
    </HomeCard>
  );
}
