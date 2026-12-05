import type { Ref } from "react";
import { ArrowPrevious, SlidersHorizontal } from "./icons";
import { LearningContentsToggle } from "./LearningContentsToggle";
import { Button } from "./ui/button";
import { learningT } from "../i18n/learning";
import type { AppLanguage } from "../types";
import type { LearningLanguage } from "../learning/types";

export function LearningReaderHeader({
  language,
  bookLanguage,
  title,
  hasReview,
  ready,
  wide,
  contentsRef,
  onBack,
  onContents,
  onOptions,
}: {
  language: AppLanguage;
  bookLanguage: LearningLanguage;
  title: string;
  hasReview: boolean;
  ready: boolean;
  wide: boolean;
  contentsRef: Ref<HTMLButtonElement>;
  onBack: () => void;
  onContents: (opener: HTMLButtonElement) => void;
  onOptions: (opener: HTMLButtonElement) => void;
}) {
  return (
    <header className="learn-reader-header" data-wide={wide || undefined}>
      <Button variant="ghost" size="icon" onClick={onBack} aria-label={learningT(language, "back")}>
        <ArrowPrevious aria-hidden="true" />
      </Button>
      <div className="learn-reader-title">
        <h1 lang={bookLanguage} dir={bookLanguage === "ar" ? "rtl" : "ltr"}>
          {title}
        </h1>
        {hasReview && <span className="learn-edition-badge">{learningT(language, "reviewBadge")}</span>}
      </div>
      {!wide && (
        <LearningContentsToggle language={language} ready={ready} buttonRef={contentsRef} onToggle={onContents} />
      )}
      <Button
        variant="outline"
        className="learn-toolbar-action learn-compact-action"
        onClick={(event) => onOptions(event.currentTarget)}
        aria-haspopup="dialog"
        aria-label={learningT(language, "options")}
      >
        <SlidersHorizontal aria-hidden="true" />
        <span className="learn-action-label">{learningT(language, "options")}</span>
      </Button>
    </header>
  );
}
