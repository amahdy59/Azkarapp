import { ArrowPrevious, Bookmark, BookmarkCheck, SlidersHorizontal } from "./icons";
import { ReadingHeaderSurface } from "./ReadingHeaderSurface";
import { Button } from "./ui/button";
import { learningT } from "../i18n/learning";
import type { AppLanguage } from "../types";
import type { LearningLanguage } from "../learning/types";

export function LearningReaderHeader({
  language,
  bookLanguage,
  title,
  ready,
  bookmarked,
  chromeCollapsed,
  onBack,
  onBookmark,
  onOptions,
}: {
  language: AppLanguage;
  bookLanguage: LearningLanguage;
  title: string;
  ready: boolean;
  bookmarked: boolean;
  chromeCollapsed?: boolean;
  onBack: () => void;
  onBookmark: () => void;
  onOptions: (opener: HTMLButtonElement) => void;
}) {
  return (
    <ReadingHeaderSurface className="learn-reader-chrome-surface">
      <header className="learn-reader-header" data-chrome-collapsed={chromeCollapsed || undefined}>
        <Button variant="ghost" size="icon" onClick={onBack} aria-label={learningT(language, "back")}>
          <ArrowPrevious aria-hidden="true" />
        </Button>
        <div className="learn-reader-title">
          <h1 lang={bookLanguage} dir={bookLanguage === "ar" ? "rtl" : "ltr"} title={title}>
            {title}
          </h1>
        </div>
        <div className="learn-reader-header-tools">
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
