import { useId, useState } from "react";
import { Button } from "./ui/button";
import { worshipT } from "../i18n/worship";
import { artworkForStage, worshipArtworkUrl } from "../learning/worshipArtwork";
import type { WorshipGuideId } from "../learning/worshipIdentity";
import type { AppLanguage } from "../types";

/** Images are still, never mirrored in RTL, and never presented as simulated movement. */
export function WorshipLessonScene({
  guide,
  stage,
  language,
  reduceMotion,
}: {
  guide: WorshipGuideId;
  stage: string;
  language: AppLanguage;
  reduceMotion: boolean;
}) {
  const artwork = artworkForStage(guide, stage);
  const captionId = useId();
  const [detail, setDetail] = useState(false);
  const [phase, setPhase] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  return (
    <figure className="worship-visual" data-still={reduceMotion || undefined}>
      <div
        className={`worship-image-wrap${!artwork ? " is-text" : ""}${detail && phase === "ready" ? " is-detail" : ""}`}
        style={artwork ? { aspectRatio: `${artwork.width} / ${artwork.height}` } : undefined}
      >
        {artwork && phase !== "failed" && (
          <img
            key={attempt}
            data-testid="worship-artwork"
            src={worshipArtworkUrl(artwork)}
            width={artwork.width}
            height={artwork.height}
            alt={artwork.alt[language]}
            decoding="async"
            fetchPriority="high"
            onLoad={() => setPhase("ready")}
            onError={() => setPhase("failed")}
            style={{
              transformOrigin: `${artwork.focus.x}% ${artwork.focus.y}%`,
              transform: detail && phase === "ready" ? `scale(${artwork.focus.scale})` : undefined,
            }}
            aria-describedby={captionId}
          />
        )}
        {(!artwork || phase !== "ready") && (
          <div className="worship-image-recovery">
            <p role="status">
              {worshipT(language, !artwork ? "textOnly" : phase === "failed" ? "imageFailed" : "imageLoading")}
            </p>
            {artwork && phase === "failed" && (
              <Button
                variant="outline"
                onClick={() => {
                  setPhase("loading");
                  setAttempt(attempt + 1);
                }}
              >
                {worshipT(language, "retryImage")}
              </Button>
            )}
          </div>
        )}
      </div>
      <figcaption id={captionId} className="worship-image-caption">
        <p>{artwork ? artwork.detail[language] : worshipT(language, "textOnly")}</p>
        {artwork && (
          <div role="group" aria-label={worshipT(language, "imageView")} className="worship-segmented">
            <Button variant="ghost" aria-pressed={!detail} onClick={() => setDetail(false)}>
              {worshipT(language, "fullImage")}
            </Button>
            <Button variant="ghost" aria-pressed={detail} disabled={phase !== "ready"} onClick={() => setDetail(true)}>
              {worshipT(language, "detailImage")}
            </Button>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
