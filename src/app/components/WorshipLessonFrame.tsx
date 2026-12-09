import { useRef, type ReactNode, type Ref } from "react";
import { ScreenContainer } from "./ScreenContainer";
import { WorshipNavigation } from "./WorshipNavigation";
import { Button } from "./ui/button";
import { ArrowNext, ArrowPrevious } from "./icons";
import { curriculumT } from "../i18n/worshipCurriculum";
import { lessonArrowDelta } from "./lessonKeyboard";
import type { AppLanguage } from "../types";
import "./worship-lesson-frame.css";

interface LessonAction {
  label: string;
  shortLabel?: string;
  disabled?: boolean;
  onClick: () => void;
}

/** One viewport frame and one navigation instance; content size never positions its controls. */
export function WorshipLessonFrame({
  title,
  language,
  direction,
  headingRef,
  onBack,
  onLessons,
  previous,
  next,
  className = "",
  children,
}: {
  title: string;
  language: AppLanguage;
  direction: "rtl" | "ltr";
  headingRef?: Ref<HTMLHeadingElement>;
  onBack: () => void;
  onLessons: () => void;
  previous?: LessonAction;
  next?: LessonAction;
  className?: string;
  children: ReactNode;
}) {
  const fallbackHeading = useRef<HTMLHeadingElement>(null);
  const controls = Boolean(previous && next);
  const previousKey = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
  const nextKey = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
  return (
    <ScreenContainer
      dir={direction}
      screenName={title}
      className={`worship-lesson-shell ${className}`}
      role="region"
      aria-label={title}
      tabIndex={0}
      onKeyDown={(event) => {
        if (!previous || !next || !event.currentTarget.contains(event.target as Node)) return;
        const delta = lessonArrowDelta(event.nativeEvent, direction);
        if (delta === null) return;
        event.preventDefault();
        const action = delta === 1 ? next : previous;
        if (!action.disabled) action.onClick();
      }}
    >
      <WorshipNavigation
        title={title}
        headingRef={headingRef ?? fallbackHeading}
        language={language}
        onBack={onBack}
        onLessons={onLessons}
      />
      <div className="worship-lesson-viewport" data-has-controls={controls || undefined}>
        <div
          className="worship-lesson-scroll scroll-container"
          data-worship-scroll
          tabIndex={-1}
          role="group"
          aria-label={curriculumT(language, "lessonContent")}
        >
          {children}
        </div>
        {previous && next && (
          <nav className="worship-step-controls" aria-label={curriculumT(language, "instructionNavigation")}>
            {[
              { action: previous, key: previousKey, previous: true },
              { action: next, key: nextKey, previous: false },
            ].map((item) => (
              <Button
                key={item.key}
                variant={item.previous ? "outline" : "default"}
                className={`worship-step-control ${item.previous ? "is-previous curriculum-btn-secondary" : "is-next curriculum-btn-primary"}`}
                disabled={item.action.disabled}
                onClick={item.action.onClick}
                aria-label={item.action.label}
                aria-keyshortcuts={item.key}
                title={`${item.action.label} (${item.key === "ArrowLeft" ? "←" : "→"})`}
              >
                <span className="worship-step-control-face" aria-hidden="true">
                  {item.previous ? <ArrowPrevious /> : <ArrowNext />}
                </span>
                <span className="worship-step-control-caption">{item.action.shortLabel ?? item.action.label}</span>
              </Button>
            ))}
          </nav>
        )}
      </div>
    </ScreenContainer>
  );
}
