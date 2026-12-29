import { useEffect, useState } from "react";
import { RotateCcw, Undo } from "./icons";
import { Modal, SheetHeader } from "./ResponsiveSheet";
import { Button } from "./ui/button";
import { learningT } from "../i18n/learning";
import { formatNumerals } from "../formatting";
import type { LearningPassageActionItem } from "../learning/readingPassages";
import type { AppLanguage } from "../types";

const TARGET_PRESETS = [3, 7, 33, 100] as const;

export function LearningPassageCounterSheet({
  open,
  passage,
  language,
  direction,
  bookLanguage,
  onClose,
  onOpenMasbaha,
}: {
  open: boolean;
  passage: LearningPassageActionItem | null;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  bookLanguage: "ar" | "en";
  onClose: () => void;
  onOpenMasbaha?: () => void;
}) {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(passage?.suggestedCount ?? 33);

  useEffect(() => {
    if (open) {
      setCount(0);
      setTarget(passage?.suggestedCount ?? 33);
    }
  }, [open, passage?.id, passage?.suggestedCount]);

  if (!passage) return null;
  const presets =
    passage.suggestedCount && !TARGET_PRESETS.includes(passage.suggestedCount as 3)
      ? [passage.suggestedCount, ...TARGET_PRESETS]
      : [...TARGET_PRESETS];
  const reached = count >= target;

  return (
    <Modal
      open={open}
      onClose={onClose}
      protectedSurface
      showCloseButton={false}
      language={language}
      direction={direction}
      title={passage.title}
    >
      <SheetHeader title={passage.title} onClose={onClose} language={language} direction={direction} />
      <div
        className="learn-passage-counter-sheet"
        data-source-unit={passage.unitId}
        data-source-page={String(passage.sourcePage)}
      >
        <p className="learn-counter-passage-preview" lang={bookLanguage} dir={bookLanguage === "ar" ? "rtl" : "ltr"}>
          {passage.preview}
        </p>

        <div className="learn-counter-presets" role="group" aria-label={learningT(language, "countPassage")}>
          {presets.map((preset) => (
            <Button
              key={preset}
              type="button"
              variant={target === preset ? "secondary" : "outline"}
              size="sm"
              aria-pressed={target === preset}
              onClick={() => setTarget(preset)}
            >
              {formatNumerals(preset, language)}
            </Button>
          ))}
        </div>

        <button
          type="button"
          className="learn-counter-tap-pad"
          data-reached={reached || undefined}
          onClick={() => setCount((prev) => prev + 1)}
          aria-live="polite"
        >
          <span className="learn-counter-value">
            {formatNumerals(count, language)} / {formatNumerals(target, language)}
          </span>
          <span className="learn-counter-hint">
            {reached
              ? learningT(language, "counterDone", { target: formatNumerals(target, language) })
              : learningT(language, "countPassage")}
          </span>
        </button>

        <div className="learn-counter-controls">
          <Button
            type="button"
            variant="outline"
            disabled={count === 0}
            onClick={() => setCount((prev) => Math.max(0, prev - 1))}
          >
            <Undo aria-hidden="true" />
            {learningT(language, "counterUndo")}
          </Button>
          <Button type="button" variant="outline" disabled={count === 0} onClick={() => setCount(0)}>
            <RotateCcw aria-hidden="true" />
            {learningT(language, "counterReset")}
          </Button>
          {onOpenMasbaha && (
            <Button type="button" variant="ghost" onClick={onOpenMasbaha}>
              {learningT(language, "openFullMasbaha")}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
