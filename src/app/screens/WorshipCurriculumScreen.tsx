import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ScreenContainer } from "../components/ScreenContainer";
import { Button } from "../components/ui/button";
import { ArrowNext, ArrowPrevious, Bookmark, BookOpen, ChevronDown, Info, Search } from "../components/icons";
import { WorshipCourseContents } from "../components/WorshipCourseContents";
import { WorshipNavigation } from "../components/WorshipNavigation";
import { WorshipLessonFrame } from "../components/WorshipLessonFrame";
import { ResponsiveSheet, SheetHeader } from "../components/ResponsiveSheet";
import { WorshipLessonMap } from "../components/WorshipLessonMap";
import { WorshipLessonPractice } from "../components/WorshipLessonPractice";
import { WorshipLessonScene } from "../components/WorshipLessonScene";
import { WorshipLessonStepper } from "../components/WorshipLessonStepper";
import { WorshipStepPicker } from "../components/WorshipStepPicker";
import { focusWorshipInstruction } from "../components/worshipScroll";
import { WorshipSupplicationSection } from "../components/WorshipSupplicationCard";
import { useLearningState } from "../hooks/useLearningLibrary";
import { useWorshipAudio } from "../hooks/useWorshipAudio";
import { guideStateId } from "../learning/worship";
import { readLearningState, updateLearningState } from "../learning/learningState";
import {
  activeSegmentForArtwork,
  curriculumLessons,
  curriculumSourceLabel,
  curriculumSourceGroups,
  findCurriculumLesson,
  hasCurriculumAudio,
  instructionClauseKind,
  instructionText,
  instructionSegments,
  prayerDiagramRows,
  recitationsForInstruction,
  WORSHIP_PRAYER_KEYS,
  type WorshipLesson,
} from "../learning/worshipCurriculum";
import { stepMetaFor } from "../learning/worshipStepMeta";
import { lessonStageId, type WorshipLessonId } from "../learning/worshipCurriculumIdentity";
import { curriculumT } from "../i18n/worshipCurriculum";
import { worshipT } from "../i18n/worship";
import { instructionArtworkIds } from "../learning/readerArtwork";
import { formatNumerals } from "../formatting";
import type { WorshipGuideProps } from "./WorshipGuideScreen";
import "../components/worship-curriculum.css";

export function WorshipCurriculumScreen(props: WorshipGuideProps) {
  const lesson = findCurriculumLesson(props.guide, props.stageId ?? "");
  return lesson ? <CurriculumLesson key={lesson.id} {...props} lesson={lesson} /> : <CurriculumIndex {...props} />;
}

function CurriculumIndex({ guide, language, direction, onStageChange, onBack }: WorshipGuideProps) {
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [expandAll, setExpandAll] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const state = useLearningState()[guideStateId(guide)];
  const allLessons = curriculumLessons(guide);
  const resume = findCurriculumLesson(guide, state?.position?.unitId ?? "");
  const suggested = resume ?? allLessons[0]!;
  const savedCount = allLessons.filter((lesson) =>
    state?.bookmarks.includes(lessonStageId(lesson.id as WorshipLessonId)),
  ).length;
  const resumeStepSummary = resume
    ? curriculumT(language, "instruction", {
        current: Math.round((state?.position?.offset ?? 0) * (resume.steps.length - 1)) + 1,
        total: resume.steps.length,
      })
    : undefined;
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
          <div className="curriculum-explore-header">
            <h2 id="curriculum-contents-title">{curriculumT(language, "explore")}</h2>
            {!normalizedQuery && !savedOnly && (
              <Button variant="ghost" onClick={() => setExpandAll(!expandAll)}>
                {curriculumT(language, expandAll ? "collapseAll" : "expandAll")}
              </Button>
            )}
          </div>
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
            <Button
              variant="ghost"
              aria-label={curriculumT(language, "all")}
              aria-pressed={!savedOnly}
              onClick={() => setSavedOnly(false)}
            >
              <span>{curriculumT(language, "all")}</span>
              <span className="curriculum-filter-count" aria-hidden="true">
                {allLessons.length.toLocaleString(language)}
              </span>
            </Button>
            <Button
              variant="ghost"
              aria-label={curriculumT(language, "savedLessons")}
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly(true)}
            >
              <Bookmark aria-hidden="true" />
              <span>{curriculumT(language, "savedLessons")}</span>
              <span className="curriculum-filter-count" aria-hidden="true">
                {savedCount.toLocaleString(language)}
              </span>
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
            expandAll={expandAll}
            bookmarks={state?.bookmarks ?? []}
            currentStage={state?.position?.unitId}
            currentStepSummary={resumeStepSummary}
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
  const [visitedSteps, setVisitedSteps] = useState<Set<number>>(() => new Set());
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [storageFailure, setStorageFailure] = useState(false);
  const [notice, setNotice] = useState<"saved" | "removed" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const focusInstruction = useRef<"instruction" | "stepper" | null>(null);
  const saved = useLearningState()[stateId];
  const audio = useWorshipAudio(audioController, requestAudioModule, `${stage}:${step}`);
  const lessons = curriculumLessons(guide);
  const index = lessons.findIndex((l) => l.id === lesson.id);
  const instruction = lesson.steps[step]!;
  const cards = recitationsForInstruction(lesson, step);
  const bookmarked = saved?.bookmarks.includes(stage) ?? false;
  const { stepSources, otherSources } = curriculumSourceGroups(lesson, step, language);
  const stepperItems = lesson.steps.map((_, stepIndex) => {
    const meta = stepMetaFor(lesson, stepIndex);
    return { shortLabel: meta.short[language], title: meta.title[language] };
  });
  const currentStepMeta = stepMetaFor(lesson, step);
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
  useLayoutEffect(() => {
    if (focusInstruction.current) {
      focusWorshipInstruction(heading.current, focusInstruction.current === "stepper");
      focusInstruction.current = null;
    }
  }, [step]);
  const go = (next: number, markCurrentComplete = false, focus: "instruction" | "stepper" = "instruction") => {
    audio.cancel();
    if (markCurrentComplete) {
      setVisitedSteps((previous) => {
        if (previous.has(step)) return previous;
        const copy = new Set(previous);
        copy.add(step);
        return copy;
      });
    }
    focusInstruction.current = focus;
    setStep(next);
  };
  const openLesson = (next: WorshipLesson) => {
    audio.cancel();
    onStageChange(lessonStageId(next.id as WorshipLessonId));
  };
  const tip =
    lesson.id === "W-00" && step >= 1 && step <= 3
      ? "washingTip"
      : lesson.id === "P-00" && step === 1
        ? "openingTip"
        : lesson.id === "S-C"
          ? "funeralTip"
          : lesson.id === "P-K"
            ? "fridayTip"
            : null;
  const imageIds = instructionArtworkIds(lesson.id, step);
  const initialArtworkId = imageIds[0];
  const [activeArtworkId, setActiveArtworkId] = useState<string | undefined>(() => initialArtworkId);
  useEffect(() => {
    setActiveArtworkId(initialArtworkId);
  }, [lesson.id, step, initialArtworkId]);
  const segments = instructionSegments(instructionText(lesson, step, language));
  const highlightedClause = imageIds.length > 1 ? activeSegmentForArtwork(lesson.id, step, activeArtworkId) : null;
  const hasVisualStage = imageIds.length > 0;
  const hasContextTable =
    !hasVisualStage &&
    (lesson.diagram.type === "rakahs" || lesson.diagram.type === "travel" || lesson.diagram.type === "rawatib");
  const hasSecondColumn = hasVisualStage || hasContextTable;
  const isLastStep = step === lesson.steps.length - 1;
  const clarificationLabel = curriculumT(language, isLastStep ? "stepReminderLabel" : "stepClarificationLabel");
  return (
    <WorshipLessonFrame
      title={lesson.title[language]}
      language={language}
      direction={direction}
      headingRef={title}
      className="curriculum-screen"
      onBack={onBack}
      onLessons={() => {
        audio.cancel();
        onStageChange("lessons");
      }}
      previous={{
        label: curriculumT(language, "previousInstruction"),
        disabled: step === 0,
        onClick: () => go(step - 1),
      }}
      next={{
        label: !isLastStep
          ? curriculumT(language, "nextInstruction")
          : index < lessons.length - 1
            ? curriculumT(language, "nextLessonWithTitle", { title: lessons[index + 1]!.title[language] })
            : curriculumT(language, "reviewLessons"),
        shortLabel: curriculumT(
          language,
          !isLastStep ? "nextShort" : index < lessons.length - 1 ? "nextLesson" : "allLessons",
        ),
        onClick: () =>
          !isLastStep
            ? go(step + 1, true)
            : index < lessons.length - 1
              ? openLesson(lessons[index + 1]!)
              : onStageChange("lessons"),
      }}
    >
      <div
        className="worship-curriculum"
        lang={language}
        data-lesson={lesson.id}
        data-single-column={!hasSecondColumn || undefined}
      >
        <section
          className={`curriculum-instruction${hasVisualStage ? " has-photo-stage" : hasContextTable ? " has-diagram-stage" : ""}`}
          aria-labelledby="curriculum-step-heading"
        >
          <div className="curriculum-step-header">
            <WorshipLessonStepper
              steps={stepperItems}
              currentStep={step}
              visitedSteps={visitedSteps}
              language={language}
              onSelectStep={(stepIndex) => go(stepIndex, false, "stepper")}
            />
          </div>
          <div className="curriculum-step-body">
            <div className="curriculum-reading-flow">
              <div className="curriculum-step-title-group">
                <div className="curriculum-step-title-row">
                  <h2
                    id="curriculum-step-heading"
                    ref={heading}
                    tabIndex={-1}
                    className="curriculum-step-title"
                    aria-label={`${currentStepMeta.title[language]} — ${curriculumT(language, "stepProgress", { current: step + 1, total: lesson.steps.length })}`}
                  >
                    {currentStepMeta.title[language]}
                  </h2>
                  <span className="curriculum-step-progress" aria-hidden="true">
                    {curriculumT(language, "stepProgress", {
                      current: formatNumerals(step + 1, language),
                      total: formatNumerals(lesson.steps.length, language),
                    })}
                  </span>
                  <div className="curriculum-inline-step">
                    <WorshipStepPicker
                      steps={stepperItems.map((item) => item.title)}
                      current={step}
                      visitedSteps={visitedSteps}
                      language={language}
                      direction={direction}
                      headingRef={heading}
                      onSelect={(stepIndex) => go(stepIndex)}
                    />
                  </div>
                </div>
              </div>
              <div className="curriculum-step-prose">
                {segments.length > 1 ? (
                  ["W-00", "P-00", "P-G"].includes(lesson.id) ? (
                    <ul className="curriculum-instruction-text curriculum-action-groups">
                      {segments.map((part, clauseIndex) => {
                        const kind = instructionClauseKind(part);
                        const active = highlightedClause === clauseIndex;
                        const noteContinuation =
                          kind === "caution" &&
                          clauseIndex > 0 &&
                          instructionClauseKind(segments[clauseIndex - 1]!) === "caution";
                        const continuation = clauseIndex > 0 && /^\s*(?:ثم|then)\s+(?:أنتهي|finish)\b/iu.test(part);
                        return (
                          <li
                            key={clauseIndex}
                            data-clause-kind={kind}
                            data-note-continuation={noteContinuation || undefined}
                            data-active-clause={active || undefined}
                            data-clause-continuation={continuation || undefined}
                            data-note-label={kind === "caution" ? clarificationLabel : undefined}
                          >
                            {kind === "caution" && !noteContinuation && (
                              <>
                                <Info className="curriculum-note-icon" aria-hidden="true" />
                              </>
                            )}
                            {part}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="curriculum-instruction-text curriculum-action-groups">
                      {segments.map((part, clauseIndex) => {
                        const kind = instructionClauseKind(part);
                        const active = highlightedClause === clauseIndex;
                        const noteContinuation =
                          kind === "caution" &&
                          clauseIndex > 0 &&
                          instructionClauseKind(segments[clauseIndex - 1]!) === "caution";
                        const continuation = clauseIndex > 0 && /^\s*(?:ثم|then)\s+(?:أنتهي|finish)\b/iu.test(part);
                        return (
                          <p
                            key={clauseIndex}
                            data-clause-kind={kind}
                            data-note-continuation={noteContinuation || undefined}
                            data-active-clause={active || undefined}
                            data-clause-continuation={continuation || undefined}
                            data-note-label={kind === "caution" ? clarificationLabel : undefined}
                          >
                            {kind === "caution" && !noteContinuation && (
                              <>
                                <Info className="curriculum-note-icon" aria-hidden="true" />
                              </>
                            )}
                            {part}
                          </p>
                        );
                      })}
                    </div>
                  )
                ) : (
                  <p className="curriculum-instruction-text">{instructionText(lesson, step, language)}</p>
                )}
              </div>
              <div className="curriculum-step-details">
                <WorshipSupplicationSection
                  cards={cards}
                  language={language}
                  audio={audio}
                  stepKey={`${lesson.id}:${step}`}
                />
                {audio.playing &&
                  !cards.some((card) => hasCurriculumAudio(card) && card.audioClipId === audio.activeClipId) && (
                    <Button variant="outline" onClick={audio.pause}>
                      {worshipT(language, "pause")}
                    </Button>
                  )}
                <p className={audio.notice ? "curriculum-live-status" : "sr-only"} role="status">
                  {audio.notice ? worshipT(language, audio.notice) : ""}
                </p>
                {tip && (
                  <details key={`${lesson.id}-${step}`} className="curriculum-tip">
                    <summary>
                      <span>{curriculumT(language, "tip")}</span>
                      <ChevronDown className="curriculum-disclosure" aria-hidden="true" />
                    </summary>
                    <p>{curriculumT(language, tip)}</p>
                  </details>
                )}
              </div>
            </div>
            {hasSecondColumn && (
              <div className="curriculum-stage-visual">
                {hasVisualStage ? (
                  <WorshipLessonScene
                    guide={guide}
                    stage={stage}
                    imageIds={imageIds}
                    language={language}
                    direction={direction}
                    reduceMotion={reduceMotion}
                    allowExpand
                    onViewChange={setActiveArtworkId}
                  />
                ) : (
                  <StepContextVisual lesson={lesson} language={language} />
                )}
              </div>
            )}
          </div>
          {isLastStep && index < lessons.length - 1 && (
            <p className="curriculum-next-destination">
              {curriculumT(language, "finalInstructionBridge", { title: lessons[index + 1]!.title[language] })}
            </p>
          )}
        </section>
        {isLastStep && (
          <div className="curriculum-final-extras" data-lesson-keyboard="ignore">
            <WorshipLessonPractice key={lesson.id} lesson={lesson} language={language} />
            {index > 0 && (
              <div className="curriculum-adjacent-nav">
                <Button variant="ghost" onClick={() => openLesson(lessons[index - 1]!)}>
                  <ArrowPrevious aria-hidden="true" />
                  <span>{curriculumT(language, "previousLesson")}</span>
                </Button>
              </div>
            )}
          </div>
        )}
        <footer
          data-lesson-keyboard="ignore"
          className="curriculum-resources"
          aria-label={curriculumT(language, "lessonTools")}
        >
          <Button
            variant="ghost"
            className="curriculum-save-trigger"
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
          <details id="curriculum-about" className="curriculum-about">
            <summary>
              <Info className="curriculum-resource-icon" aria-hidden="true" />
              <span>{curriculumT(language, "aboutLesson")}</span>
            </summary>
            <div className="curriculum-optional-body">
              <p className="font-semibold">{lesson.title[language]}</p>
              <p className="curriculum-meta">
                {curriculumT(language, "lesson", { current: index + 1, total: lessons.length })}
              </p>
              <p className="curriculum-objective">{lesson.objective[language]}</p>
              <div className="curriculum-actions curriculum-tools">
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
                <Button
                  variant="ghost"
                  onClick={() => {
                    focusWorshipInstruction(heading.current);
                  }}
                >
                  {curriculumT(language, "returnToInstruction")}
                </Button>
              </div>
              {saved?.audience === "child" && (
                <p className="curriculum-meta">{curriculumT(language, "coLearningHint")}</p>
              )}
              <p className="curriculum-meta">{worshipT(language, "local")}</p>
            </div>
          </details>
          <details className="curriculum-map-disclosure">
            <summary>
              <span>{curriculumT(language, "map")}</span>
              <ChevronDown className="curriculum-disclosure" aria-hidden="true" />
            </summary>
            <div className="curriculum-optional-body">
              <WorshipLessonMap lesson={lesson} language={language} />
            </div>
          </details>
          <Button
            variant="ghost"
            className="curriculum-source-trigger"
            aria-label={curriculumT(language, "sourcesDetailed")}
            onClick={() => setSourcesOpen(true)}
          >
            <BookOpen className="curriculum-resource-icon" aria-hidden="true" />
            <span>{curriculumT(language, "sources")}</span>
          </Button>
        </footer>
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
              <summary>
                {curriculumT(language, "original")}
                <ChevronDown className="curriculum-disclosure" aria-hidden="true" />
              </summary>
              <p>{instruction.text[language]}</p>
            </details>
            {stepSources.length > 0 && (
              <>
                <h4 className="curriculum-sources-group-title">{curriculumT(language, "stepSourcesHeading")}</h4>
                <ul>
                  {stepSources.map((source) => (
                    <li key={source.id}>
                      <a className="worship-source-link" href={source.url} target="_blank" rel="noreferrer" dir="auto">
                        {curriculumSourceLabel(source, language)}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {otherSources.length > 0 && (
              <>
                <h4 className="curriculum-sources-group-title">{curriculumT(language, "lessonSourcesHeading")}</h4>
                <ul>
                  {otherSources.map((source) => (
                    <li key={source.id}>
                      <a className="worship-source-link" href={source.url} target="_blank" rel="noreferrer" dir="auto">
                        {curriculumSourceLabel(source, language)}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </ResponsiveSheet>
      </div>
    </WorshipLessonFrame>
  );
}

/** Compact structured reference panel for rakah/travel/rawatib comparison lessons. */
function StepContextVisual({ lesson, language }: { lesson: WorshipLesson; language: "ar" | "en" }) {
  const diagram = lesson.diagram;
  const prayerRows = diagram.type === "travel" || diagram.type === "rawatib" ? prayerDiagramRows(diagram.type) : null;
  return (
    <aside className="curriculum-step-preview" aria-label={diagram.title[language]}>
      <p className="curriculum-step-preview-eyebrow">{curriculumT(language, "stepDiagramLabel")}</p>
      <p className="curriculum-step-preview-title">{diagram.title[language]}</p>
      {diagram.type === "rakahs" ? (
        <div className="curriculum-step-preview-pills">
          <span>{curriculumT(language, "rakahs2Label")}</span>
          <span>{curriculumT(language, "rakahs3Label")}</span>
          <span>{curriculumT(language, "rakahs4Label")}</span>
        </div>
      ) : prayerRows ? (
        <table className="curriculum-step-preview-table">
          <thead>
            <tr>
              <th scope="col">{curriculumT(language, "prayer")}</th>
              <th scope="col">{curriculumT(language, diagram.type === "travel" ? "resident" : "before")}</th>
              <th scope="col">{curriculumT(language, diagram.type === "travel" ? "shortened" : "after")}</th>
            </tr>
          </thead>
          <tbody>
            {WORSHIP_PRAYER_KEYS.map((prayerKey, rowIndex) => (
              <tr key={prayerKey}>
                <th scope="row">{curriculumT(language, prayerKey)}</th>
                <td>{prayerRows[rowIndex]![0] || "—"}</td>
                <td>{prayerRows[rowIndex]![1] || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </aside>
  );
}
