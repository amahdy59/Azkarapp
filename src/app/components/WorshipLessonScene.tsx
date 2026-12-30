import { SelectField } from "./SelectField";
import { useCallback, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { lessonArrowDelta } from "./lessonKeyboard";
import { ChevronNext, ChevronPrevious, Maximize } from "./icons";
import { Button } from "./ui/button";
import { ResponsiveSheet, SheetHeader } from "./ResponsiveSheet";
import { worshipT } from "../i18n/worship";
import { worshipArtworkUrl } from "../learning/worshipArtwork";
import { readerArtworks, stageArtworkIds, type ReaderArtwork } from "../learning/readerArtwork";
import { useReaderImage } from "../hooks/useReaderImage";
import { readerArtworkLabel } from "../learning/readerArtworkLabels";
import { IslamicContentCard } from "./IslamicContentCard";
import "./worship-scene.css";
import type { WorshipGuideId } from "../learning/worshipIdentity";
import type { AppLanguage } from "../types";

/** Still images retain their full framing and anatomical direction in RTL/LTR. */
export function WorshipLessonScene({
  guide,
  stage,
  language,
  direction = "ltr",
  reduceMotion,
  imageIds,
  allowExpand = false,
  onViewChange,
}: {
  guide: WorshipGuideId;
  stage: string;
  language: AppLanguage;
  direction?: "rtl" | "ltr";
  reduceMotion: boolean;
  imageIds?: readonly string[];
  allowExpand?: boolean;
  onViewChange?: (artworkId: string) => void;
}) {
  const ids = imageIds ?? stageArtworkIds(guide, stage);
  return (
    <SceneViews
      key={`${guide}:${stage}:${ids.join(",")}`}
      ids={ids}
      language={language}
      direction={direction}
      reduceMotion={reduceMotion}
      allowExpand={allowExpand}
      onViewChange={onViewChange}
    />
  );
}

function SceneViews({
  ids,
  language,
  direction,
  reduceMotion,
  allowExpand,
  onViewChange,
}: {
  ids: readonly string[];
  language: AppLanguage;
  direction: "rtl" | "ltr";
  reduceMotion: boolean;
  allowExpand: boolean;
  onViewChange?: (artworkId: string) => void;
}) {
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const readingPosition = useRef<{ pane: HTMLElement; top: number } | null>(null);
  const captionId = useId();
  const currentId = ids[selected] ?? "";
  const artwork = readerArtworks[currentId];
  const currentLabel = readerArtworkLabel(currentId, language) ?? artwork?.alt[language] ?? "";
  const selectView = useCallback(
    (index: number) => {
      const nextIndex = Math.max(0, Math.min(ids.length - 1, index));
      if (nextIndex === selected) return;
      const pane = scene.current?.closest<HTMLElement>(".worship-lesson-shell");
      if (pane) readingPosition.current = { pane, top: pane.scrollTop };
      setSelected(nextIndex);
      onViewChange?.(ids[nextIndex]!);
    },
    [ids, onViewChange, selected],
  );
  useLayoutEffect(() => {
    const position = readingPosition.current;
    if (!position) return;
    readingPosition.current = null;
    // WebKit may re-anchor the pane when the focused illustration's caption changes height.
    if (position.pane.scrollTop !== position.top) position.pane.scrollTop = position.top;
  }, [selected]);
  const handleMediaKey = useCallback(
    (event: globalThis.KeyboardEvent) => {
      const node = event.currentTarget as HTMLElement;
      if (!node.contains(event.target as Node)) return;
      const delta = lessonArrowDelta(event, direction, Boolean(node.closest('[role="dialog"]')));
      if (delta === null) return;
      event.preventDefault();
      event.stopPropagation();
      if (ids.length > 1) selectView(selected + delta);
    },
    [direction, ids.length, selected, selectView],
  );
  // Callback refs also bind portal children mounted after the sheet opens.
  const inlineMedia = useMediaKeyTarget(handleMediaKey);
  const expandedMedia = useMediaKeyTarget(handleMediaKey);
  return (
    <div
      ref={scene}
      className="worship-scene"
      data-views={ids.length}
      style={
        artwork
          ? ({
              "--scene-ratio": artwork.width / artwork.height,
              "--scene-mobile-width":
                artwork.height > artwork.width ? "max(14rem, 60svh * var(--scene-ratio))" : "100%",
            } as CSSProperties)
          : undefined
      }
    >
      <IslamicContentCard
        as="figure"
        variant="media"
        className="worship-visual"
        data-still={reduceMotion || undefined}
        data-lesson-media
        ref={inlineMedia}
        tabIndex={-1}
        aria-keyshortcuts={ids.length > 1 ? "ArrowLeft ArrowRight" : undefined}
      >
        <div
          className="worship-image-frame"
          onTouchStart={
            ids.length > 1
              ? (e) => {
                  const pt = e.touches[0];
                  if (pt) touchStart.current = { x: pt.clientX, y: pt.clientY };
                }
              : undefined
          }
          onTouchEnd={
            ids.length > 1
              ? (e) => {
                  const start = touchStart.current;
                  const pt = e.changedTouches[0];
                  touchStart.current = null;
                  if (!start || !pt) return;
                  const dx = pt.clientX - start.x;
                  const dy = pt.clientY - start.y;
                  if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
                  const forward = direction === "rtl" ? dx > 0 : dx < 0;
                  selectView(forward ? selected + 1 : selected - 1);
                }
              : undefined
          }
        >
          <SingleScene key={artwork?.path ?? "text"} artwork={artwork} language={language} captionId={captionId} />
        </div>
        {artwork && (ids.length > 1 || allowExpand) && (
          <ViewControls
            ids={ids}
            selected={selected}
            language={language}
            direction={direction}
            onSelect={selectView}
            onExpand={allowExpand ? () => setExpanded(true) : undefined}
          />
        )}
        {(artwork || ids.length > 1) && (
          <figcaption id={captionId} className="worship-image-caption">
            {artwork && <p>{artwork.detail[language]}</p>}
          </figcaption>
        )}
      </IslamicContentCard>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {ids.length > 1
          ? `${worshipT(language, "imageNumber", { current: selected + 1, total: ids.length })}: ${currentLabel}`
          : ""}
      </p>
      {allowExpand && artwork && (
        <ResponsiveSheet
          open={expanded}
          onClose={() => setExpanded(false)}
          title={currentLabel}
          direction={direction}
          language={language}
          protectedSurface
          testId="worship-image-lightbox"
        >
          <SheetHeader title={currentLabel} language={language} onClose={() => setExpanded(false)} />
          <div className="worship-lightbox-body" ref={expandedMedia}>
            <SingleScene
              key={`expanded:${artwork.path}`}
              artwork={artwork}
              language={language}
              captionId={`${captionId}-lb`}
            />
            <p id={`${captionId}-lb`} className="worship-lightbox-caption">
              {artwork.detail[language]}
            </p>
            {ids.length > 1 && (
              <ViewControls
                ids={ids}
                selected={selected}
                language={language}
                direction={direction}
                onSelect={selectView}
              />
            )}
          </div>
        </ResponsiveSheet>
      )}
    </div>
  );
}

/** Bind on actual mount, including delayed portal mounts, and detach on replacement/unmount. */
function useMediaKeyTarget(handleKey: (event: KeyboardEvent) => void) {
  const previous = useRef<HTMLElement | null>(null);
  return useCallback(
    (node: HTMLElement | null) => {
      previous.current?.removeEventListener("keydown", handleKey);
      previous.current = node;
      node?.addEventListener("keydown", handleKey);
    },
    [handleKey],
  );
}

/** The inline and enlarged views share the same picker and arrow controls. */
function ViewControls({
  ids,
  selected,
  language,
  direction,
  onSelect,
  onExpand,
}: {
  ids: readonly string[];
  selected: number;
  language: AppLanguage;
  direction: "rtl" | "ltr";
  onSelect: (index: number) => void;
  onExpand?: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const format = new Intl.NumberFormat(language);
  const label = (id: string) => readerArtworkLabel(id, language) ?? readerArtworks[id]?.alt[language] ?? "";
  useLayoutEffect(() => {
    const active = document.activeElement;
    if (active instanceof HTMLButtonElement && active.disabled && root.current?.contains(active))
      root.current.querySelector<HTMLButtonElement>("[role=combobox]")?.focus({ preventScroll: true });
  }, [selected]);
  return (
    <div
      ref={root}
      className="worship-view-choices"
      data-multiple={ids.length > 1 || undefined}
      role="group"
      aria-label={worshipT(language, "otherViews")}
    >
      <div className="worship-view-identity">
        {ids.length > 1 ? (
          <>
            <SelectField
              hideLabel
              label={worshipT(language, "otherViews")}
              direction={direction}
              value={ids[selected]!}
              options={ids.map((value) => ({ value, label: label(value) }))}
              onChange={(value) => onSelect(ids.indexOf(value))}
            />
          </>
        ) : (
          <span className="worship-view-label">{label(ids[0]!)}</span>
        )}
      </div>
      {ids.length > 1 && (
        <Button
          variant="outline"
          size="icon"
          disabled={selected === 0}
          onClick={() => onSelect(selected - 1)}
          aria-label={worshipT(language, "previousView")}
          title={worshipT(language, "previousView")}
          aria-keyshortcuts={direction === "rtl" ? "ArrowRight" : "ArrowLeft"}
        >
          <ChevronPrevious aria-hidden="true" />
        </Button>
      )}
      {ids.length > 1 && (
        <Button
          variant="outline"
          size="icon"
          disabled={selected === ids.length - 1}
          onClick={() => onSelect(selected + 1)}
          aria-label={worshipT(language, "nextView")}
          title={worshipT(language, "nextView")}
          aria-keyshortcuts={direction === "rtl" ? "ArrowLeft" : "ArrowRight"}
        >
          <ChevronNext aria-hidden="true" />
        </Button>
      )}
      {onExpand && (
        <Button
          variant="outline"
          size="icon"
          onClick={onExpand}
          aria-label={worshipT(language, "enlargeImage")}
          title={worshipT(language, "enlargeImage")}
        >
          <Maximize aria-hidden="true" />
        </Button>
      )}
      {ids.length > 1 && (
        <span className="worship-view-count">
          {worshipT(language, "imageNumber", {
            current: format.format(selected + 1),
            total: format.format(ids.length),
          })}
        </span>
      )}
    </div>
  );
}

function SingleScene({
  artwork,
  language,
  captionId,
}: {
  artwork?: ReaderArtwork;
  language: AppLanguage;
  captionId: string;
}) {
  const [phase, setPhase] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const verified = useReaderImage(artwork, attempt);
  const failed = phase === "failed" || verified?.failed;
  const src = artwork?.mime ? verified?.url : artwork ? worshipArtworkUrl(artwork) : undefined;
  const portrait = Boolean(artwork && artwork.height > artwork.width);
  const objectPosition = artwork?.focus ? `${artwork.focus.x}% ${artwork.focus.y}%` : undefined;
  return (
    <div
      className={`worship-image-wrap${!artwork ? " is-text" : ""}`}
      data-phase={!artwork ? "text" : failed ? "failed" : phase}
      data-portrait={portrait || undefined}
      style={artwork && !failed ? { aspectRatio: `${artwork.width} / ${artwork.height}` } : undefined}
    >
      {artwork && src && !failed && (
        <img
          key={attempt}
          data-testid="worship-artwork"
          src={src}
          width={artwork.width}
          height={artwork.height}
          alt={artwork.alt[language]}
          style={objectPosition ? { objectPosition } : undefined}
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
  );
}
