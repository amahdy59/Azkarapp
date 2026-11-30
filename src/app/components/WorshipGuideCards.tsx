import { Button } from "./ui/button";
import { worshipT } from "../i18n/worship";
import { guideStateId, WORSHIP_GUIDES, worshipReviewAvailable, type WorshipGuideId } from "../learning/worship";
import { useLearningState } from "../hooks/useLearningLibrary";
import type { AppLanguage } from "../types";
import "./worship.css";
import { artworkForStage, worshipArtworkUrl } from "../learning/worshipArtwork";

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
        <p className="worship-eyebrow">{worshipT(language, "arabic")}</p>
        <h2 id="worship-guides-title" className="text-title font-bold">
          {worshipT(language, "title")}
        </h2>
        <p className="text-muted-foreground">{worshipT(language, "subtitle")}</p>
      </div>
      <div className="worship-guide-cards">
        {WORSHIP_GUIDES.map((guide) => (
          <article key={guide} className="worship-guide-card">
            <div className={`worship-cover worship-cover-${guide}`} aria-hidden="true">
              <GuideCover guide={guide} />
            </div>
            <h3 className="text-xl font-bold">{worshipT(language, guide)}</h3>
            <p className="text-muted-foreground">
              {worshipT(language, guide === "wudu" ? "wuduDescription" : "prayerDescription")}
            </p>
            <Button onClick={() => onOpen(guide, state[guideStateId(guide)]?.position?.unitId)}>
              {worshipT(language, state[guideStateId(guide)]?.position ? "continue" : "start")} ·{" "}
              {worshipT(language, guide)}
            </Button>
          </article>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{worshipT(language, "preview")}</p>
    </section>
  );
}

function GuideCover({ guide }: { guide: WorshipGuideId }) {
  const artwork = artworkForStage(guide, guide === "wudu" ? "w00" : "p00");
  return artwork ? (
    <img
      src={worshipArtworkUrl(artwork)}
      width={artwork.width}
      height={artwork.height}
      alt=""
      loading="lazy"
      decoding="async"
    />
  ) : null;
}
