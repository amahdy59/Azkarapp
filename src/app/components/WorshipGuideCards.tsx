import { ArrowNext } from "./icons";
import { Button } from "./ui/button";
import { worshipT } from "../i18n/worship";
import { curriculumT } from "../i18n/worshipCurriculum";
import { curriculumLessons, findCurriculumLesson } from "../learning/worshipCurriculum";
import { isCurriculumStage } from "../learning/worshipCurriculumIdentity";
import { guideStateId, WORSHIP_GUIDES, worshipReviewAvailable, type WorshipGuideId } from "../learning/worship";
import { useLearningState } from "../hooks/useLearningLibrary";
import type { AppLanguage } from "../types";
import "./worship.css";

export function WorshipGuideCards({
  language,
  onOpen,
}: {
  language: AppLanguage;
  onOpen: (guide: WorshipGuideId, stage?: string) => void;
}) {
  const state = useLearningState();
  if (!worshipReviewAvailable()) return null;
  return (
    <section aria-labelledby="worship-guides-title" className="worship-hub">
      <div>
        <p className="worship-eyebrow">{curriculumT(language, "course")}</p>
        <h2 id="worship-guides-title" className="text-title font-bold">
          {worshipT(language, "title")}
        </h2>
        <p className="text-muted-foreground">{worshipT(language, "subtitle")}</p>
      </div>
      <div className="worship-guide-cards">
        {WORSHIP_GUIDES.map((guide) => {
          const total = curriculumLessons(guide).length;
          const savedPosition = state[guideStateId(guide)]?.position?.unitId;
          const resumeLesson =
            savedPosition && isCurriculumStage(guide, savedPosition)
              ? findCurriculumLesson(guide, savedPosition)
              : undefined;
          return (
            <article key={guide} className="worship-guide-card" aria-labelledby={`worship-guide-${guide}`}>
              <div className="worship-guide-card-head">
                <p className="worship-eyebrow">{curriculumT(language, "courseMeta", { total })}</p>
                <h3 id={`worship-guide-${guide}`} className="text-xl font-bold">
                  {worshipT(language, guide)}
                </h3>
              </div>
              <p className="text-muted-foreground">
                {worshipT(language, guide === "wudu" ? "wuduDescription" : "prayerDescription")}
              </p>
              {resumeLesson && (
                <p className="worship-guide-resume">
                  <strong>{curriculumT(language, "lastVisited")}:</strong> {resumeLesson.title[language]}
                  {" · "}
                  {curriculumT(language, "stepProgress", {
                    current:
                      Math.round(
                        (state[guideStateId(guide)]?.position?.offset ?? 0) * (resumeLesson.steps.length - 1),
                      ) + 1,
                    total: resumeLesson.steps.length,
                  })}
                </p>
              )}
              <div className="worship-guide-actions">
                <Button
                  className="w-full"
                  onClick={() => {
                    onOpen(
                      guide,
                      savedPosition && isCurriculumStage(guide, savedPosition)
                        ? savedPosition
                        : guide === "wudu"
                          ? "lesson-W-00"
                          : "lesson-P-00",
                    );
                  }}
                >
                  <span>
                    {curriculumT(language, resumeLesson ? "continueGuide" : "startGuide", {
                      guide: worshipT(language, guide),
                    })}
                  </span>
                  <ArrowNext aria-hidden="true" />
                </Button>
                <Button
                  className="worship-guide-secondary"
                  variant="ghost"
                  onClick={() => {
                    onOpen(
                      guide,
                      savedPosition && !isCurriculumStage(guide, savedPosition)
                        ? savedPosition
                        : guide === "wudu"
                          ? "w00"
                          : "p00",
                    );
                  }}
                >
                  {curriculumT(language, "basics")}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">{worshipT(language, "preview")}</p>
    </section>
  );
}
