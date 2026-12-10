import { useRef, useState, type RefObject } from "react";
import { Button } from "./ui/button";
import { ChevronDown, List } from "./icons";
import { ResponsiveSheet, SheetHeader } from "./ResponsiveSheet";
import { curriculumT } from "../i18n/worshipCurriculum";
import { focusWorshipInstruction } from "./worshipScroll";
import type { AppLanguage } from "../types";
import "./worship-step-picker.css";

/** A compact step identity also provides direct access to the full sequence. */
export function WorshipStepPicker({
  steps,
  current,
  visitedSteps,
  language,
  direction,
  headingRef,
  onSelect,
}: {
  steps: readonly string[];
  current: number;
  visitedSteps?: ReadonlySet<number>;
  language: AppLanguage;
  direction: "rtl" | "ltr";
  headingRef: RefObject<HTMLHeadingElement>;
  onSelect: (index: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = useRef(false);
  const list = useRef<HTMLOListElement>(null);
  const title = curriculumT(language, "stepJump");
  return (
    <>
      <Button
        variant="outline"
        className="worship-step-picker-trigger"
        data-lesson-keyboard="ignore"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          selected.current = false;
          setOpen(true);
        }}
      >
        <List aria-hidden="true" />
        <span>{curriculumT(language, "stepProgress", { current: current + 1, total: steps.length })}</span>
        <ChevronDown aria-hidden="true" />
      </Button>
      <ResponsiveSheet
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        language={language}
        direction={direction}
        protectedSurface
        testId="worship-step-picker"
        onOpenAutoFocus={(event) => {
          const currentList = list.current;
          const active = currentList?.querySelector<HTMLButtonElement>('[aria-current="step"]');
          if (!currentList || !active) return;
          event.preventDefault();
          active.focus({ preventScroll: true });
          const itemBounds = active.getBoundingClientRect();
          const listBounds = currentList.getBoundingClientRect();
          const inset = Math.max(0, (currentList.clientHeight - itemBounds.height) / 2);
          currentList.scrollTop += itemBounds.top - listBounds.top - currentList.clientTop - inset;
        }}
        onCloseAutoFocus={(event) => {
          if (selected.current) {
            event.preventDefault();
            selected.current = false;
            focusWorshipInstruction(headingRef.current);
          }
        }}
      >
        <SheetHeader title={title} language={language} onClose={() => setOpen(false)} />
        <ol ref={list} className="worship-step-picker-list">
          {steps.map((name, index) => (
            <li key={index}>
              <Button
                variant="ghost"
                aria-current={index === current ? "step" : undefined}
                data-state={index === current ? "current" : visitedSteps?.has(index) ? "visited" : "upcoming"}
                onClick={() => {
                  selected.current = true;
                  setOpen(false);
                  onSelect(index);
                }}
              >
                <span className="worship-step-picker-number" aria-hidden="true">
                  {new Intl.NumberFormat(language).format(index + 1)}
                </span>
                <span>{name}</span>
                {index === current && (
                  <span className="worship-step-picker-current">{curriculumT(language, "currentStep")}</span>
                )}
                {index !== current && visitedSteps?.has(index) && <span>{curriculumT(language, "visitedStep")}</span>}
              </Button>
            </li>
          ))}
        </ol>
      </ResponsiveSheet>
    </>
  );
}
