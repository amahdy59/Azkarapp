import type { Ref } from "react";
import { ArrowPrevious, List, PanelLeftIcon, SlidersHorizontal } from "./icons";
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
  contentsExpanded,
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
  contentsExpanded: boolean;
  contentsRef: Ref<HTMLButtonElement>;
  onBack: () => void;
  onContents: (opener: HTMLButtonElement) => void;
  onOptions: (opener: HTMLButtonElement) => void;
}) {
  const toggleLabel = learningT(
    language,
    wide ? (contentsExpanded ? "collapseContents" : "expandContents") : "contents",
  );
  return (
    <header className="learn-reader-header">
      <Button variant="ghost" size="icon" onClick={onBack} aria-label={learningT(language, "back")}>
        <ArrowPrevious aria-hidden="true" />
      </Button>
      <div className="learn-reader-title">
        <h1 lang={bookLanguage} dir={bookLanguage === "ar" ? "rtl" : "ltr"}>
          {title}
        </h1>
        {hasReview && <span className="learn-edition-badge">{learningT(language, "reviewBadge")}</span>}
      </div>
      <Button
        ref={contentsRef}
        variant="outline"
        size="icon"
        className="learn-contents-toggle"
        aria-label={toggleLabel}
        title={toggleLabel}
        onClick={(event) => onContents(event.currentTarget)}
        disabled={!ready}
        aria-haspopup={wide ? undefined : "dialog"}
        aria-expanded={wide ? contentsExpanded : undefined}
      >
        {wide && contentsExpanded ? (
          <PanelLeftIcon className="learn-panel-icon" aria-hidden="true" />
        ) : (
          <List aria-hidden="true" />
        )}
      </Button>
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
