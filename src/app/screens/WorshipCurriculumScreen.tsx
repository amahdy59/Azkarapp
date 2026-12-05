import { useEffect, useRef, useState } from "react";
import { ScreenContainer } from "../components/ScreenContainer";
import { Button } from "../components/ui/button";
import { ArrowNext, Bookmark, Search, BookOpen, ChevronDown } from "../components/icons";
import { WorshipCourseContents } from "../components/WorshipCourseContents";
import { WorshipNavigation } from "../components/WorshipNavigation";
import { ResponsiveSheet, SheetHeader } from "../components/ResponsiveSheet";
import { WorshipLessonMap } from "../components/WorshipLessonMap";
import { WorshipLessonPractice } from "../components/WorshipLessonPractice";
import { WorshipLessonScene } from "../components/WorshipLessonScene";
import { useLearningState } from "../hooks/useLearningLibrary";
import { useWorshipAudio } from "../hooks/useWorshipAudio";
import { guideStateId } from "../learning/worship";
import { readLearningState, updateLearningState } from "../learning/learningState";
import {
  curriculum,
  curriculumLessons,
  curriculumSourceLabel,
  findCurriculumLesson,
  hasCurriculumAudio,
  instructionText,
  recitationsForInstruction,
  type WorshipLesson,
} from "../learning/worshipCurriculum";
import { lessonStageId, type WorshipLessonId } from "../learning/worshipCurriculumIdentity";
import { curriculumT } from "../i18n/worshipCurriculum";
import { worshipT } from "../i18n/worship";
import { instructionArtworkIds } from "../learning/readerArtwork";
import type { WorshipGuideProps } from "./WorshipGuideScreen";
import "../components/worship-curriculum.css";

export function WorshipCurriculumScreen(props: WorshipGuideProps) {
  const lesson = findCurriculumLesson(props.guide, props.stageId ?? "");
  return lesson ? <CurriculumLesson key={lesson.id} {...props} lesson={lesson} /> : <CurriculumIndex {...props} />;
}

function CurriculumIndex({ guide, language, direction, onStageChange, onBack }: WorshipGuideProps) {
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const state = useLearningState()[guideStateId(guide)];
  const allLessons = curriculumLessons(guide);
  const resume = findCurriculumLesson(guide, state?.position?.unitId ?? "");
  const suggested = resume ?? allLessons[0]!;
  const normalizedQuery = query
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .toLocaleLowerCase()
    .trim();
  const lessons = allLessons.filter(
    (lesson) =>
      (!savedOnly || state?.bookmarks.includes(lessonStageId(lesson.id as WorshipLessonId))) &&
      `${lesson.title[language]} ${lesson.objective[language]}`
        .normalize("NFKD")
        .replace(/[\u064B-\u065F\u0670]/g, "")
        .toLocaleLowerCase()
        .includes(normalizedQuery),
  );
  return (
    <ScreenContainer
      dir={direction}
      screenName={worshipT(language, guide)}
      className="curriculum-screen"
      role="region"
      aria-label={worshipT(language, guide)}
      tabIndex={0}
    >
      <WorshipNavigation title={worshipT(language, guide)} language={language} onBack={onBack} />
      <div className="worship-curriculum" lang={language}>
        <header className="curriculum-course-heading">
          <div className="curriculum-course-mark" aria-hidden="true">
            <BookOpen />
          </div>
          <div>
            <p className="curriculum-eyebrow">{curriculumT(language, "course")}</p>
            <h1>{worshipT(language, guide)}</h1>
            <p className="curriculum-meta">{curriculumT(language, "courseMeta", { total: allLessons.length })}</p>
          </div>
        </header>
        <section className="curriculum-start" aria-label={curriculumT(language, resume ? "continue" : "start")}>
          <p className="curriculum-eyebrow">{curriculumT(language, resume ? "lastVisited" : "beginWith")}</p>
          <h2>{suggested.title[language]}</h2>
          {resume && (
            <p className="curriculum-meta">
              {curriculumT(language, "instruction", {
                current: Math.round((state?.position?.offset ?? 0) * (resume.steps.length - 1)) + 1,
                total: resume.steps.length,
              })}
            </p>
          )}
          <Button onClick={() => onStageChange(lessonStageId(suggested.id as WorshipLessonId))}>
            {curriculumT(language, resume ? "continue" : "start")}
            <ArrowNext aria-hidden="true" />
          </Button>
        </section>
        <details className="curriculum-review">
          <summary>
            {curriculumT(language, "reviewEdition")}
            <ChevronDown aria-hidden="true" />
          </summary>
          <p>{curriculumT(language, "preview")}</p>
        </details>
        <section className="curriculum-contents" aria-labelledby="curriculum-contents-title">
          <h2 id="curriculum-contents-title">{curriculumT(language, "explore")}</h2>
          <label className="curriculum-search">
            <span className="sr-only">{curriculumT(language, "search")}</span>
            <span>
              <Search aria-hidden="true" />
              <input
                ref={searchInput}
                type="search"
                placeholder={curriculumT(language, "search")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </span>
          </label>
          <div className="curriculum-filters" role="group" aria-label={curriculumT(language, "allLessons")}>
            <Button variant="ghost" aria-pressed={!savedOnly} onClick={() => setSavedOnly(false)}>
              {curriculumT(language, "all")}
            </Button>
            <Button variant="ghost" aria-pressed={savedOnly} onClick={() => setSavedOnly(true)}>
              <Bookmark aria-hidden="true" />
              {curriculumT(language, "savedLessons")}
            </Button>
          </div>
          <p className={lessons.length ? "sr-only" : "curriculum-empty"} role="status" aria-atomic="true">
            {query || savedOnly
              ? lessons.length
                ? curriculumT(language, "results", { total: lessons.length })
                : curriculumT(language, savedOnly && !query ? "noSaved" : "noResults")
              : ""}
          </p>
          {!lessons.length && (
            <Button
              variant="outline"
              className="curriculum-reset"
              onClick={() => {
                setQuery("");
                setSavedOnly(false);
                searchInput.current?.focus();
              }}
            >
              {curriculumT(language, "reset")}
            </Button>
          )}
          <WorshipCourseContents
            lessons={lessons}
            allLessons={allLessons}
            language={language}
            filtered={!!normalizedQuery || savedOnly}
            bookmarks={state?.bookmarks ?? []}
            currentStage={state?.position?.unitId}
            onOpen={onStageChange}
          />
        </section>
        <Button
          className="curriculum-basics"
          variant="ghost"
          onClick={() => onStageChange(guide === "wudu" ? "w00" : "p00")}
        >
          {curriculumT(language, "basics")}
        </Button>
      </div>
    </ScreenContainer>
  );
}

function CurriculumLesson({
  lesson,
  guide,
  language,
  direction,
  onStageChange,
  onBack,
  reduceMotion,
  audioController,
  requestAudioModule,
}: WorshipGuideProps & { lesson: WorshipLesson }) {
  const stateId = guideStateId(guide);
  const stage = lessonStageId(lesson.id as WorshipLessonId);
  const initial = useRef(readLearningState()[stateId]);
  const [step, setStep] = useState(() =>
    initial.current?.position?.unitId === stage
      ? Math.round(initial.current.position.offset * (lesson.steps.length - 1))
      : 0,
  );
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [storageFailure, setStorageFailure] = useState(false);
  const [notice, setNotice] = useState<"saved" | "removed" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const focusInstruction = useRef(false);
  const saved = useLearningState()[stateId];
  const audio = useWorshipAudio(audioController, requestAudioModule, `${stage}:${step}`);
  const lessons = curriculumLessons(guide);
  const index = lessons.findIndex((l) => l.id === lesson.id);
  const instruction = lesson.steps[step]!;
  const cards = recitationsForInstruction(lesson, step);
  const bookmarked = saved?.bookmarks.includes(stage) ?? false;
  const sourceIds = new Set(lesson.steps.flatMap((s) => s.sources).concat(cards.flatMap((c) => c.sourceIds)));
  const sources = curriculum.sources.filter((s) => sourceIds.has(s.id));
  useEffect(() => {
    setStorageFailure(
      !updateLearningState(stateId, (previous) => ({
        ...previous,
        position: { unitId: stage, offset: step / (lesson.steps.length - 1) },
        lastReadAt: Date.now(),
      })),
    );
  }, [stateId, stage, step, lesson.steps.length]);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (focusInstruction.current) {
      heading.current?.focus();
      focusInstruction.current = false;
    }
  }, [step]);
  const go = (next: number) => {
    audio.pause();
    focusInstruction.current = true;
    setStep(next);
  };
  const openLesson = (next: WorshipLesson) => {
    audio.pause();
    onStageChange(lessonStageId(next.id as WorshipLessonId));
  };
  const tip =
    lesson.id === "W-00"
      ? "washingTip"
      : lesson.id === "P-00" && step === 1
        ? "openingTip"
        : lesson.id === "S-C"
          ? "funeralTip"
          : lesson.id === "P-K"
            ? "fridayTip"
            : null;
  const imageIds = instructionArtworkIds(lesson.id, step);
  return (
    <ScreenContainer
      dir={direction}
      screenName={lesson.title[language]}
      className="curriculum-screen"
      role="region"
      aria-label={lesson.title[language]}
      tabIndex={0}
    >
      <WorshipNavigation
        title={lesson.title[language]}
        language={language}
        onBack={onBack}
        onLessons={() => {
          audio.pause();
          onStageChange("lessons");
        }}
      />
      <div className="worship-curriculum" lang={language} data-lesson={lesson.id}>
        <header className="curriculum-lesson-heading">
          <p className="curriculum-eyebrow">
            {curriculumT(language, "lesson", { current: index + 1, total: lessons.length })}
          </p>
          <h1 ref={title} tabIndex={-1}>
            {lesson.title[language]}
          </h1>
          <p className="curriculum-objective">{lesson.objective[language]}</p>
        </header>
        <div className="curriculum-actions curriculum-tools">
          <Button
            variant="ghost"
            aria-pressed={bookmarked}
            onClick={() => {
              const ok = updateLearningState(stateId, (previous) => ({
                ...previous,
                bookmarks: bookmarked
                  ? previous.bookmarks.filter((id) => id !== stage)
                  : [...previous.bookmarks, stage],
              }));
              setStorageFailure(!ok);
              setNotice(ok ? (bookmarked ? "removed" : "saved") : null);
            }}
          >
            <Bookmark aria-hidden="true" />
            {curriculumT(language, bookmarked ? "removeBookmark" : "bookmark")}
          </Button>
          <Button
            variant="ghost"
            aria-pressed={saved?.audience === "child"}
            onClick={() =>
              setStorageFailure(
                !updateLearningState(stateId, (previous) => ({
                  ...previous,
                  audience: previous.audience === "child" ? "adult" : "child",
                })),
              )
            }
          >
            {curriculumT(language, "coLearning")}
          </Button>
        </div>
        {saved?.audience === "child" && <p className="curriculum-panel">{curriculumT(language, "coLearningHint")}</p>}
        <section className="curriculum-panel curriculum-instruction" aria-labelledby="curriculum-step-heading">
          <h2 id="curriculum-step-heading" ref={heading} tabIndex={-1} className="text-title font-bold">
            {curriculumT(language, "instruction", { current: step + 1, total: lesson.steps.length })}
          </h2>
          <progress
            max={lesson.steps.length}
            value={step + 1}
            aria-label={curriculumT(language, "instruction", { current: step + 1, total: lesson.steps.length })}
          />
          <p className="curriculum-instruction-text">{instructionText(lesson, step, language)}</p>
          {imageIds.length > 0 && (
            <WorshipLessonScene
              guide={guide}
              stage={stage}
              imageIds={imageIds}
              language={language}
              reduceMotion={reduceMotion}
            />
          )}
          {cards.length > 0 && (
            <section aria-labelledby="curriculum-words-title" className="curriculum-words">
              <h3 id="curriculum-words-title" className="text-title font-bold">
                {curriculumT(language, "words")}
              </h3>
              {cards.map((card) => (
                <details key={`${step}:${card.id}`} open={cards.length === 1} data-recitation={card.id}>
                  <summary>{card.title[language]}</summary>
                  <p className="zikr-text curriculum-sacred" lang="ar" dir="rtl">
                    {card.arabic}
                  </p>
                  {card.id === "quran-112" && <p className="text-sm">{curriculumT(language, "example")}</p>}
                  {language === "en" && (
                    <p lang="en" dir="ltr">
                      <strong>{curriculumT(language, "meaning")}:</strong> {card.meaningEn}
                    </p>
                  )}
                  {hasCurriculumAudio(card) && (
                    <Button variant="outline" onClick={() => audio.listen(card.audioClipId!)}>
                      {worshipT(language, "listen")}
                      <span className="sr-only">: {card.title[language]}</span>
                    </Button>
                  )}
                </details>
              ))}
            </section>
          )}
          {audio.playing && (
            <Button variant="outline" onClick={audio.pause}>
              {worshipT(language, "pause")}
            </Button>
          )}
          <p className={audio.notice ? undefined : "sr-only"} role="status">
            {audio.notice ? worshipT(language, audio.notice) : ""}
          </p>
          {tip && (
            <details className="curriculum-tip">
              <summary>{curriculumT(language, "tip")}</summary>
              <p>{curriculumT(language, tip)}</p>
            </details>
          )}
          <div className="curriculum-actions">
            <Button variant="outline" disabled={step === 0} onClick={() => go(step - 1)}>
              {curriculumT(language, "previousInstruction")}
            </Button>
            <Button disabled={step === lesson.steps.length - 1} onClick={() => go(step + 1)}>
              {curriculumT(language, "nextInstruction")}
            </Button>
          </div>
          <Button variant="ghost" onClick={() => setSourcesOpen(true)}>
            {curriculumT(language, "sources")}
          </Button>
        </section>
        <details className="curriculum-panel curriculum-map-disclosure">
          <summary>{curriculumT(language, "map")}</summary>
          <WorshipLessonMap lesson={lesson} language={language} />
        </details>
        <WorshipLessonPractice key={lesson.id} lesson={lesson} language={language} />
        <nav className="curriculum-actions" aria-label={curriculumT(language, "allLessons")}>
          <Button variant="outline" disabled={index === 0} onClick={() => openLesson(lessons[index - 1]!)}>
            {curriculumT(language, "previousLesson")}
          </Button>
          {index < lessons.length - 1 ? (
            <Button onClick={() => openLesson(lessons[index + 1]!)}>{curriculumT(language, "nextLesson")}</Button>
          ) : (
            <Button onClick={() => onStageChange("lessons")}>{curriculumT(language, "reviewLessons")}</Button>
          )}
        </nav>
        <details className="curriculum-review">
          <summary>
            {curriculumT(language, "reviewEdition")}
            <ChevronDown aria-hidden="true" />
          </summary>
          <p>{curriculumT(language, "preview")}</p>
          <p>{worshipT(language, "local")}</p>
        </details>
        <p className={storageFailure || notice ? undefined : "sr-only"} role="status">
          {storageFailure ? worshipT(language, "sessionOnly") : notice ? curriculumT(language, notice) : ""}
        </p>
        <ResponsiveSheet
          open={sourcesOpen}
          onClose={() => setSourcesOpen(false)}
          title={curriculumT(language, "sources")}
          direction={direction}
          language={language}
          protectedSurface
          testId="curriculum-sources"
        >
          <SheetHeader
            title={curriculumT(language, "sources")}
            language={language}
            onClose={() => setSourcesOpen(false)}
          />
          <div className="curriculum-source-body">
            <p>{curriculumT(language, "sourceNote")}</p>
            <h3 className="font-bold">{curriculumT(language, "method")}</h3>
            <p>{lesson.fiqh[language]}</p>
            <details>
              <summary>{curriculumT(language, "original")}</summary>
              <p>{instruction.text[language]}</p>
            </details>
            <ul>
              {sources.map((source) => (
                <li key={source.id}>
                  <a className="worship-source-link" href={source.url} target="_blank" rel="noreferrer" dir="auto">
                    {curriculumSourceLabel(source, language)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </ResponsiveSheet>
      </div>
    </ScreenContainer>
  );
}
