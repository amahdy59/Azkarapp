import { useState } from "react";
import { Button } from "./ui/button";
import { curriculumT } from "../i18n/worshipCurriculum";
import { worshipT } from "../i18n/worship";
import type { WorshipLesson } from "../learning/worshipCurriculum";
import type { AppLanguage } from "../types";

/** Answers support reflection, never grade physical worship or collect private disclosures. */
export function WorshipLessonPractice({ lesson, language }: { lesson: WorshipLesson; language: AppLanguage }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <section className="curriculum-panel curriculum-practice" aria-labelledby="curriculum-practice-title">
      <h2 id="curriculum-practice-title" className="text-title font-bold">
        {curriculumT(language, "practice")}
      </h2>
      <p className="text-sm text-muted-foreground">{curriculumT(language, "practiceHint")}</p>
      <p>{lesson.practice.question[language]}</p>
      <Button
        variant="outline"
        aria-expanded={revealed}
        aria-controls="curriculum-practice-answer"
        onClick={() => setRevealed(!revealed)}
      >
        {curriculumT(language, revealed ? "hideAnswer" : "showAnswer")}
      </Button>
      <div id="curriculum-practice-answer" hidden={!revealed}>
        <p className="font-semibold">{curriculumT(language, "answer")}</p>
        <p>{lesson.practice.answer[language]}</p>
      </div>
      <p className="text-sm text-muted-foreground">{worshipT(language, "practiceNote")}</p>
    </section>
  );
}
