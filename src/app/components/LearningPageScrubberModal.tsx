import { useEffect, useId, useState } from "react";
import { Modal, SheetHeader } from "./ResponsiveSheet";
import { Button } from "./ui/button";
import { learningT } from "../i18n/learning";
import { learningPageTarget, type LearningReadingTarget } from "../learning/readingNavigation";
import type { LearningReadingPage } from "../learning/readingPages";
import type { LearningPack } from "../learning/types";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";

export function LearningPageScrubberModal({
  open,
  onClose,
  language,
  direction,
  pack,
  pages,
  currentIndex,
  onSelectPageIndex,
  onNavigateUnit,
}: {
  open: boolean;
  onClose: () => void;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  pack: LearningPack;
  pages: readonly LearningReadingPage[];
  currentIndex: number;
  onSelectPageIndex: (index: number) => void;
  onNavigateUnit: (unitId: string, target: LearningReadingTarget) => void;
}) {
  const id = useId();
  const [scrubIndex, setScrubIndex] = useState(currentIndex);
  const [sourceInput, setSourceInput] = useState("");
  const [sourceError, setSourceError] = useState(false);

  useEffect(() => {
    if (open) {
      setScrubIndex(currentIndex);
      setSourceInput("");
      setSourceError(false);
    }
  }, [open, currentIndex]);

  const previewPage = pages[scrubIndex] || pages[0];
  if (!previewPage) return null;

  const sourceSpan =
    previewPage.sourcePage === previewPage.endSourcePage
      ? formatNumerals(previewPage.sourcePage, language)
      : learningT(language, "sourcePageRange", {
          from: formatNumerals(previewPage.sourcePage, language),
          to: formatNumerals(previewPage.endSourcePage, language),
        });

  return (
    <Modal
      open={open}
      onClose={onClose}
      protectedSurface
      showCloseButton={false}
      language={language}
      direction={direction}
      title={learningT(language, "pageScrubberTitle")}
    >
      <SheetHeader
        title={learningT(language, "pageScrubberTitle")}
        onClose={onClose}
        language={language}
        direction={direction}
      />
      <div
        className="learn-scrubber-sheet"
        data-source-units={previewPage.unitIds.join(",")}
        data-source-page-start={String(previewPage.sourcePage)}
        data-source-page-end={String(previewPage.endSourcePage)}
      >
        <div className="learn-scrubber-preview">
          <strong>{previewPage.title}</strong>
          <p className="text-sm text-muted-foreground">
            {learningT(language, "readingPositionStatus", {
              current: formatNumerals(scrubIndex + 1, language),
              total: formatNumerals(pages.length, language),
              title: sourceSpan,
            })}
          </p>
        </div>

        <label htmlFor={`${id}-range`} className="sr-only">
          {learningT(language, "pageScrubberTitle")}
        </label>
        <input
          id={`${id}-range`}
          type="range"
          min={0}
          max={Math.max(0, pages.length - 1)}
          value={scrubIndex}
          onChange={(event) => setScrubIndex(Number(event.target.value))}
          className="learn-scrubber-range"
        />

        <div className="learn-scrubber-actions">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onSelectPageIndex(0);
              onClose();
            }}
          >
            {learningT(language, "backToCover")}
          </Button>
          <Button
            type="button"
            onClick={() => {
              onSelectPageIndex(scrubIndex);
              onClose();
            }}
          >
            {learningT(language, "jumpToPage")}
          </Button>
        </div>

        <form
          className="learn-page-jump"
          onSubmit={(event) => {
            event.preventDefault();
            const target = learningPageTarget(pack, sourceInput);
            setSourceError(!target);
            if (target) {
              onNavigateUnit(target.id, { kind: "page" });
              onClose();
            }
          }}
        >
          <label htmlFor={`${id}-source-page`}>{learningT(language, "pageNumber")}</label>
          <div className="learn-page-jump-controls">
            <input
              id={`${id}-source-page`}
              type="text"
              inputMode="numeric"
              dir="auto"
              value={sourceInput}
              aria-invalid={sourceError || undefined}
              aria-describedby={`${id}-source-help`}
              onChange={(event) => {
                setSourceInput(event.target.value);
                setSourceError(false);
              }}
            />
            <Button type="submit" variant="outline">
              {learningT(language, "go")}
            </Button>
          </div>
          <p id={`${id}-source-help`} role={sourceError ? "alert" : undefined}>
            {learningT(language, sourceError ? "pageNotFound" : "sourcePageHelp")}
          </p>
        </form>
      </div>
    </Modal>
  );
}
