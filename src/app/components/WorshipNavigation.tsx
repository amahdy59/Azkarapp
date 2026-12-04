import { useRef, type Ref } from "react";
import { ArrowPrevious, List } from "./icons";
import { Button } from "./ui/button";
import { useScrollElevation } from "../hooks/useScrollElevation";
import { curriculumT } from "../i18n/worshipCurriculum";
import { worshipT } from "../i18n/worship";
import type { AppLanguage } from "../types";
import "./worship-navigation.css";

/** One navigation row in normal DOM order; the actual scroll owner drives context. */
export function WorshipNavigation({
  title,
  language,
  onBack,
  onLessons,
  position,
  headingRef,
  lessonDetails,
}: {
  title: string;
  language: AppLanguage;
  onBack: () => void;
  onLessons?: () => void;
  position?: { current: number; total: number };
  /** Lesson pages use this row as their one visible page heading from entry. */
  headingRef?: Ref<HTMLHeadingElement>;
  lessonDetails?: { id: string; expanded: boolean; open: () => void };
}) {
  const anchor = useRef<HTMLElement>(null);
  const scrolled = useScrollElevation(anchor);
  return (
    <nav
      ref={anchor}
      className="worship-navigation"
      data-scrolled={scrolled || undefined}
      aria-label={curriculumT(language, "navigation")}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={onBack}
        aria-label={worshipT(language, "back")}
        title={worshipT(language, "back")}
      >
        <ArrowPrevious aria-hidden="true" />
      </Button>
      {headingRef ? (
        <h1 ref={headingRef} tabIndex={-1} className="worship-navigation-title" data-page-title title={title}>
          {lessonDetails ? (
            <button
              type="button"
              onClick={lessonDetails.open}
              aria-label={`${curriculumT(language, "aboutLesson")}: ${title}`}
              aria-controls={lessonDetails.id}
              aria-expanded={lessonDetails.expanded}
            >
              {title}
            </button>
          ) : (
            title
          )}
        </h1>
      ) : (
        <span className="worship-navigation-title" title={title} aria-hidden={!scrolled}>
          {title}
        </span>
      )}
      {position && (
        <span className="worship-navigation-position">
          <span className="sr-only">{curriculumT(language, "lesson", position)}</span>
          <span aria-hidden="true" dir="ltr">
            {new Intl.NumberFormat(language).format(position.current)} /{" "}
            {new Intl.NumberFormat(language).format(position.total)}
          </span>
        </span>
      )}
      {onLessons && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onLessons}
          aria-label={curriculumT(language, "allLessons")}
          title={curriculumT(language, "allLessons")}
        >
          <List aria-hidden="true" />
        </Button>
      )}
    </nav>
  );
}
