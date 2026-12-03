import { Button } from "./ui/button";
import { worshipT } from "../i18n/worship";
import { curriculumT } from "../i18n/worshipCurriculum";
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
        {WORSHIP_GUIDES.map((guide) => (
          <article key={guide} className="worship-guide-card">
            <h3 className="text-xl font-bold">{worshipT(language, guide)}</h3>
            <p className="text-muted-foreground">
              {worshipT(language, guide === "wudu" ? "wuduDescription" : "prayerDescription")}
            </p>
            <Button
              onClick={() => {
                const position = state[guideStateId(guide)]?.position?.unitId;
                onOpen(
                  guide,
                  position && isCurriculumStage(guide, position)
                    ? position
                    : guide === "wudu"
                      ? "lesson-W-00"
                      : "lesson-P-00",
                );
              }}
            >
              {curriculumT(language, "course")} · {worshipT(language, guide)}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                const position = state[guideStateId(guide)]?.position?.unitId;
                onOpen(
                  guide,
                  position && !isCurriculumStage(guide, position) ? position : guide === "wudu" ? "w00" : "p00",
                );
              }}
            >
              {curriculumT(language, "basics")} · {worshipT(language, guide)}
            </Button>
          </article>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{worshipT(language, "preview")}</p>
    </section>
  );
}
