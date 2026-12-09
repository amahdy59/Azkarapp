import { useLayoutEffect, useRef, type Ref } from "react";
import { ArrowPrevious, List } from "./icons";
import { Button } from "./ui/button";
import { headerScrollViewport, useScrollElevation } from "../hooks/useScrollElevation";
import { curriculumT } from "../i18n/worshipCurriculum";
import type { AppLanguage } from "../types";
import "./worship-navigation.css";

/** One navigation row in normal DOM order; the actual scroll owner drives context. */
export function WorshipNavigation({
  title,
  language,
  onBack,
  onLessons,
  headingRef,
}: {
  title: string;
  language: AppLanguage;
  onBack: () => void;
  onLessons?: () => void;
  /** Lesson pages use this row as their one visible page heading from entry. */
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const anchor = useRef<HTMLElement>(null);
  const scrolled = useScrollElevation(anchor);
  useLayoutEffect(() => {
    const nav = anchor.current;
    if (!nav) return;
    const viewport = headerScrollViewport(nav);
    if (!viewport) return;
    const measure = () => viewport.style.setProperty("--worship-navigation-height", `${nav.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => {
      observer.disconnect();
      viewport.style.removeProperty("--worship-navigation-height");
    };
  }, []);
  return (
    <nav
      ref={anchor}
      className="worship-navigation"
      data-lesson-keyboard="ignore"
      data-scrolled={scrolled || undefined}
      aria-label={curriculumT(language, "navigation")}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={onBack}
        aria-label={curriculumT(language, "backToLearn")}
        title={curriculumT(language, "backToLearn")}
      >
        <ArrowPrevious aria-hidden="true" />
      </Button>
      {headingRef ? (
        <h1 ref={headingRef} tabIndex={-1} className="worship-navigation-title" data-page-title title={title}>
          <span className="worship-navigation-title-text">{title}</span>
        </h1>
      ) : (
        <span className="worship-navigation-title" title={title} aria-hidden={!scrolled}>
          {title}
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
