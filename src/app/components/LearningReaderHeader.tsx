import { ArrowPrevious, Bookmark, BookmarkCheck, SlidersHorizontal } from "./icons";
import { ReadingHeaderSurface } from "./ReadingHeaderSurface";
import { Button } from "./ui/button";
import { learningT } from "../i18n/learning";
import type { AppLanguage } from "../types";
import type { LearningLanguage } from "../learning/types";
import type { Ref } from "react";
import { LearningContentsToggle } from "./LearningContentsToggle";

export function LearningReaderHeader({
  language,
  bookLanguage,
  title,
  ready,
  bookmarked,
  onBack,
  onBookmark,
  onOptions,
  contentsReady,
  contentsExpanded,
  contentsButtonRef,
  onContentsToggle,
}: {
  language: AppLanguage;
  bookLanguage: LearningLanguage;
  title: string;
  ready: boolean;
  bookmarked: boolean;
  onBack: () => void;
  onBookmark: () => void;
  onOptions: (opener: HTMLButtonElement) => void;
  contentsReady?: boolean;
  contentsExpanded?: boolean;
  contentsButtonRef?: Ref<HTMLButtonElement>;
  onContentsToggle?: (opener: HTMLButtonElement) => void;
}) {
  return (
    <ReadingHeaderSurface className="learn-reader-chrome-surface">
      <header className="learn-reader-header">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label={learningT(language, "back")}>
          <ArrowPrevious aria-hidden="true" />
        </Button>
        <div className="learn-reader-title">
          <h1 lang={bookLanguage} dir={bookLanguage === "ar" ? "rtl" : "ltr"} title={title}>
            {title}
          </h1>
        </div>
        <div className="learn-reader-header-tools">
          {onContentsToggle && (
            <LearningContentsToggle
              language={language}
              ready={contentsReady ?? false}
              expanded={contentsExpanded}
              buttonRef={contentsButtonRef}
              onToggle={onContentsToggle}
            />
          )}
          <Button
            variant="ghost"
            size="icon"
            className="learn-bookmark-button"
            disabled={!ready}
            aria-label={learningT(language, bookmarked ? "removeBookmark" : "bookmark")}
            title={learningT(language, bookmarked ? "removeBookmark" : "bookmark")}
            aria-pressed={bookmarked}
            onClick={onBookmark}
          >
            {bookmarked ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="learn-toolbar-action learn-compact-action"
            onClick={(event) => onOptions(event.currentTarget)}
            aria-haspopup="dialog"
            aria-label={learningT(language, "options")}
          >
            <SlidersHorizontal aria-hidden="true" />
          </Button>
        </div>
      </header>
    </ReadingHeaderSurface>
  );
}
