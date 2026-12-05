import { useRef } from "react";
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
}: {
  title: string;
  language: AppLanguage;
  onBack: () => void;
  onLessons?: () => void;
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
      <span className="worship-navigation-title" title={title} aria-hidden={!scrolled}>
        {title}
      </span>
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
