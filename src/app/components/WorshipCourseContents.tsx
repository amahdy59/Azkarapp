import { ArrowNext, Bookmark, ChevronDown } from "./icons";
import { Button } from "./ui/button";
import { curriculumT } from "../i18n/worshipCurriculum";
import { lessonStageId, type WorshipLessonId } from "../learning/worshipCurriculumIdentity";
import type { WorshipLesson } from "../learning/worshipCurriculum";
import type { AppLanguage } from "../types";

const groups = ["foundations", "purification", "daily", "special", "circumstances"] as const;

/** Native disclosures keep the course scannable; filtered results are always expanded. */
export function WorshipCourseContents({
  lessons,
  allLessons,
  language,
  filtered,
  expandAll = false,
  bookmarks,
  currentStage,
  currentStepSummary,
  onOpen,
}: {
  lessons: WorshipLesson[];
  allLessons: WorshipLesson[];
  language: AppLanguage;
  filtered: boolean;
  expandAll?: boolean;
  bookmarks: string[];
  currentStage?: string;
  currentStepSummary?: string;
  onOpen: (stage: string) => void;
}) {
  return (
    <div className="curriculum-groups">
      {groups.map((group) => {
        const entries = lessons.filter((lesson) => lesson.group === group);
        return entries.length ? (
          <details
            className="curriculum-group"
            key={`${group}:${filtered}:${expandAll}`}
            open={filtered || expandAll || group === "foundations"}
          >
            <summary>
              <h3>{curriculumT(language, group)}</h3>
              <span className="curriculum-group-count">{entries.length.toLocaleString(language)}</span>
              <ChevronDown className="curriculum-disclosure" aria-hidden="true" />
            </summary>
            <ul className="curriculum-index">
              {entries.map((lesson) => {
                const stage = lessonStageId(lesson.id as WorshipLessonId);
                return (
                  <li key={lesson.id}>
                    <Button
                      variant="ghost"
                      onClick={() => onOpen(stage)}
                      aria-current={stage === currentStage ? "location" : undefined}
                    >
                      <span className="curriculum-lesson-number" aria-hidden="true">
                        {(allLessons.indexOf(lesson) + 1).toLocaleString(language, { minimumIntegerDigits: 2 })}
                      </span>
                      <span className="curriculum-lesson-copy">
                        <strong>{lesson.title[language]}</strong>
                        <span>{lesson.objective[language]}</span>
                        {stage === currentStage && (
                          <span className="curriculum-lesson-status">
                            {curriculumT(language, "lastVisited")}
                            {currentStepSummary ? ` · ${currentStepSummary}` : ""}
                          </span>
                        )}
                      </span>
                      {bookmarks.includes(stage) ? (
                        <span>
                          <Bookmark aria-hidden="true" />
                          <span className="sr-only">{curriculumT(language, "savedLesson")}</span>
                        </span>
                      ) : (
                        <ArrowNext aria-hidden="true" />
                      )}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </details>
        ) : null;
      })}
    </div>
  );
}
