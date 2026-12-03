import { useId, useState } from "react";
import { Button } from "./ui/button";
import { worshipT } from "../i18n/worship";
import { worshipArtworkUrl } from "../learning/worshipArtwork";
import { readerArtworks, stageArtworkIds, type ReaderArtwork } from "../learning/readerArtwork";
import { useReaderImage } from "../hooks/useReaderImage";
import type { WorshipGuideId } from "../learning/worshipIdentity";
import type { AppLanguage } from "../types";

/** Images are still, never mirrored in RTL, and never presented as simulated movement. */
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
  const [detail, setDetail] = useState(false);
  const artwork = readerArtworks[ids[selected] ?? ""];
  return (
    <div className="worship-visual">
      <SingleScene
        key={artwork?.path ?? "text"}
        artwork={artwork}
        language={language}
        reduceMotion={reduceMotion}
        detail={detail}
        setDetail={setDetail}
      />
      {ids.length > 1 && (
        <div className="worship-segmented" role="group" aria-label={worshipT(language, "otherViews")}>
          {ids.map((id, index) => (
            <Button
              key={id}
              variant="outline"
              aria-pressed={selected === index}
              onClick={() => {
                setDetail(false);
                setSelected(index);
              }}
            >
              {worshipT(language, "imageNumber", { current: index + 1, total: ids.length })}
              <span className="sr-only">: {readerArtworks[id]?.alt[language]}</span>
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
  detail,
  setDetail,
}: {
  artwork?: ReaderArtwork;
  language: AppLanguage;
  reduceMotion: boolean;
  detail: boolean;
  setDetail: (value: boolean) => void;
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
        className={`worship-image-wrap${!artwork ? " is-text" : ""}${detail && phase === "ready" ? " is-detail" : ""}`}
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
      <figcaption id={captionId} className="worship-image-caption">
        {artwork && <p>{artwork.detail[language]}</p>}
        {artwork && (
          <div role="group" aria-label={worshipT(language, "imageView")} className="worship-segmented">
            <Button variant="ghost" aria-pressed={!detail} onClick={() => setDetail(false)}>
              {worshipT(language, "fullImage")}
            </Button>
            <Button
              variant="ghost"
              aria-pressed={detail}
              disabled={phase !== "ready" || failed}
              onClick={() => setDetail(true)}
            >
              {worshipT(language, "detailImage")}
            </Button>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
