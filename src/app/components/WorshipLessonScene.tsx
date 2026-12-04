import { useId, useState } from "react";
import { Button } from "./ui/button";
import { worshipT } from "../i18n/worship";
import { worshipArtworkUrl } from "../learning/worshipArtwork";
import { readerArtworks, stageArtworkIds, type ReaderArtwork } from "../learning/readerArtwork";
import { useReaderImage } from "../hooks/useReaderImage";
import { readerArtworkLabel } from "../learning/readerArtworkLabels";
import "./worship-scene.css";
import type { WorshipGuideId } from "../learning/worshipIdentity";
import type { AppLanguage } from "../types";

/** Still images retain their full framing and anatomical direction in RTL/LTR. */
export function WorshipLessonScene({
  guide,
  stage,
  language,
  reduceMotion,
  imageIds,
}: {
  guide: WorshipGuideId;
  stage: string;
  language: AppLanguage;
  reduceMotion: boolean;
  imageIds?: readonly string[];
}) {
  const ids = imageIds ?? stageArtworkIds(guide, stage);
  return (
    <SceneViews key={`${guide}:${stage}:${ids.join(",")}`} ids={ids} language={language} reduceMotion={reduceMotion} />
  );
}

function SceneViews({
  ids,
  language,
  reduceMotion,
}: {
  ids: readonly string[];
  language: AppLanguage;
  reduceMotion: boolean;
}) {
  const [selected, setSelected] = useState(0);
  const artwork = readerArtworks[ids[selected] ?? ""];
  return (
    <div className="worship-scene" data-views={ids.length}>
      <SingleScene key={artwork?.path ?? "text"} artwork={artwork} language={language} reduceMotion={reduceMotion} />
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {ids.length > 1
          ? `${worshipT(language, "imageNumber", { current: selected + 1, total: ids.length })}: ${readerArtworkLabel(ids[selected]!, language) ?? artwork?.alt[language]}`
          : ""}
      </p>
      {ids.length > 1 && (
        <div className="worship-view-choices" role="group" aria-label={worshipT(language, "otherViews")}>
          {ids.map((id, index) => (
            <Button
              key={id}
              variant="outline"
              aria-pressed={selected === index}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                setSelected(index);
              }}
            >
              {readerArtworkLabel(id, language) ?? readerArtworks[id]?.alt[language]}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

function SingleScene({
  artwork,
  language,
  reduceMotion,
}: {
  artwork?: ReaderArtwork;
  language: AppLanguage;
  reduceMotion: boolean;
}) {
  const captionId = useId();
  const [phase, setPhase] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const verified = useReaderImage(artwork, attempt);
  const failed = phase === "failed" || verified?.failed;
  const src = artwork?.mime ? verified?.url : artwork ? worshipArtworkUrl(artwork) : undefined;
  return (
    <figure className="worship-visual" data-still={reduceMotion || undefined}>
      <div
        className={`worship-image-wrap${!artwork ? " is-text" : ""}`}
        style={artwork ? { aspectRatio: `${artwork.width} / ${artwork.height}` } : undefined}
      >
        {artwork && src && !failed && (
          <img
            key={attempt}
            data-testid="worship-artwork"
            src={src}
            width={artwork.width}
            height={artwork.height}
            alt={artwork.alt[language]}
            decoding="async"
            loading="eager"
            onLoad={() => setPhase("ready")}
            onError={() => setPhase("failed")}
            aria-describedby={captionId}
          />
        )}
        {(!artwork || failed || phase !== "ready") && (
          <div className="worship-image-recovery">
            <p role="status">{worshipT(language, !artwork ? "textOnly" : failed ? "imageFailed" : "imageLoading")}</p>
            {artwork && failed && (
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
      {artwork && (
        <figcaption id={captionId} className="worship-image-caption">
          <p>{artwork.detail[language]}</p>
        </figcaption>
      )}
    </figure>
  );
}
