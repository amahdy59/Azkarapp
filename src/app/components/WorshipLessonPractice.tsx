import { useState } from "react";
import { ChevronDown } from "./icons";
import { Button } from "./ui/button";
import { curriculumT } from "../i18n/worshipCurriculum";
import { worshipT } from "../i18n/worship";
import type { WorshipLesson } from "../learning/worshipCurriculum";
import type { AppLanguage } from "../types";

/** Answers support reflection, never grade physical worship or collect private disclosures. */
export function WorshipLessonPractice({ lesson, language }: { lesson: WorshipLesson; language: AppLanguage }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <details className="curriculum-panel curriculum-optional curriculum-practice-disclosure">
      <summary>
        {curriculumT(language, "practice")}
        <ChevronDown className="curriculum-disclosure" aria-hidden="true" />
      </summary>
      <div className="curriculum-practice curriculum-optional-body">
        <p className="text-sm text-muted-foreground">{curriculumT(language, "practiceHint")}</p>
        <p className="curriculum-practice-question">{lesson.practice.question[language]}</p>
        <Button
          variant="outline"
          aria-expanded={revealed}
          aria-controls="curriculum-practice-answer"
          onClick={() => setRevealed(!revealed)}
        >
          {curriculumT(language, revealed ? "hideAnswer" : "showAnswer")}
        </Button>
        <div id="curriculum-practice-answer" className="curriculum-practice-answer" hidden={!revealed}>
          <p className="font-semibold">{curriculumT(language, "answer")}</p>
          <p>{lesson.practice.answer[language]}</p>
        </div>
        <p className="text-sm text-muted-foreground">{worshipT(language, "practiceNote")}</p>
      </div>
    </details>
  );
}
