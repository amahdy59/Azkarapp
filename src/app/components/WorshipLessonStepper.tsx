import { curriculumT } from "../i18n/worshipCurriculum";
import type { AppLanguage } from "../types";
import "./worship-stepper.css";

export interface StepperItem {
  shortLabel: string;
  title: string;
}

/**
 * Coherent step progress navigation.
 * Retains every step number and marks the active step semantically.
 * Visited navigation is distinct from worship completion; no completion checkmarks.
 * Flows natively in RTL or LTR.
 */
export function WorshipLessonStepper({
  steps,
  currentStep,
  visitedSteps,
  language,
  onSelectStep,
}: {
  steps: readonly StepperItem[];
  currentStep: number;
  visitedSteps: ReadonlySet<number>;
  language: AppLanguage;
  onSelectStep: (stepIndex: number) => void;
}) {
  if (steps.length <= 1) return null;
  const total = steps.length;

  return (
    <div className="worship-stepper" data-step-count={total}>
      <div className="worship-stepper-track" role="group" aria-label={curriculumT(language, "stepJump")}>
        {steps.map((item, index) => {
          const isCurrent = index === currentStep;
          const isVisited = visitedSteps.has(index);
          const state = isCurrent ? "current" : isVisited ? "visited" : "upcoming";
          return (
            <div key={index} className="worship-stepper-item" data-state={state}>
              <button
                type="button"
                className="worship-stepper-node"
                data-state={state}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`${curriculumT(language, "instruction", { current: index + 1, total })}: ${item.title}`}
                onClick={() => {
                  if (index !== currentStep) onSelectStep(index);
                }}
              >
                <span className="worship-stepper-circle" aria-hidden="true">
                  {new Intl.NumberFormat(language).format(index + 1)}
                </span>
                <span className="worship-stepper-short">{item.shortLabel}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
