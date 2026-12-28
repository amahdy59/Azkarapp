import { useId, useState } from "react";
import type { AppLanguage } from "../types";
import { dailyLearningCT as copy } from "../i18n/dailyLearningC";
import { WEEKLY_STORIES, weeklyStoryTarget } from "../learning/weeklyStory";
import { useNow } from "../hooks/useNow";
import { Button } from "./ui/button";
import { Modal, SheetHeader } from "./ResponsiveSheet";
import { BookOpen, Lightbulb, ExternalLink } from "./icons";

export function WeeklyStoryCard({ language }: { language: AppLanguage }) {
  const id = useId();
  const now = useNow();
  const story = weeklyStoryTarget(now);
  const [open, setOpen] = useState(false);
  const dir = language === "ar" ? "rtl" : "ltr";
  return (
    <div className="mt-4 space-y-3 border-t border-border pt-4" data-testid="weekly-story">
      <h3 className="flex items-center gap-2 text-lg font-bold">
        <BookOpen aria-hidden="true" />
        {copy(language, "story")}
      </h3>
      <p className="text-sm text-muted-foreground">{copy(language, "storyDescription")}</p>
      <Button variant="outline" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {copy(language, "readStory")}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={copy(language, "story")}
        language={language}
        direction={dir}
        showCloseButton={false}
        protectedSurface
        className="daily-hadith-dialog"
      >
        <SheetHeader
          title={copy(language, "story")}
          icon={<BookOpen size={22} aria-hidden="true" />}
          onClose={() => setOpen(false)}
          closeAriaLabel={copy(language, "close")}
          language={language}
        />
        <article
          className="daily-hadith-body space-y-5"
          aria-labelledby={`${id}-title`}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- The named reading scrollport supports keyboard scrolling.
          tabIndex={0}
        >
          <header className="daily-reading-hero">
            <span className="daily-reading-emblem" aria-hidden="true">
              <BookOpen size={26} />
            </span>
            <div className="min-w-0">
              <p className="daily-reading-eyebrow">
                {copy(language, "storyPosition", {
                  current: WEEKLY_STORIES.indexOf(story) + 1,
                  total: WEEKLY_STORIES.length,
                })}
              </p>
              <h3 id={`${id}-title`} className="text-lg font-bold" lang={language} dir={dir}>
                {story.title[language]}
              </h3>
            </div>
          </header>
          <section aria-labelledby={`${id}-source`} className="daily-reading-quotation space-y-2">
            <h4 id={`${id}-source`} className="font-bold">
              {copy(language, "storyRetelling")}
            </h4>
            <p className="text-xs text-muted-foreground">{copy(language, "storyEditorial")}</p>
            {story.paragraphs[language].map((paragraph, index) => (
              <p key={index} lang={language} dir={dir} className="leading-loose">
                {paragraph}
              </p>
            ))}
          </section>
          <section aria-labelledby={`${id}-application`} className="daily-reading-insight space-y-2">
            <h4 id={`${id}-application`} className="flex items-center gap-2 font-bold">
              <Lightbulb size={19} aria-hidden="true" />
              {copy(language, "application")}
            </h4>
            <p lang={language} dir={dir} className="leading-relaxed">
              {story.applicationNote[language]}
            </p>
          </section>
          <footer className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <span className="text-xs text-muted-foreground">{story.reference[language]}</span>
            <a className="daily-hadith-source-link" href={story.sourceUrl} target="_blank" rel="noreferrer">
              <ExternalLink size={15} aria-hidden="true" />
              {copy(language, "sourceReading")}
            </a>
            <a className="daily-hadith-source-link" href={story.verificationUrl} target="_blank" rel="noreferrer">
              <ExternalLink size={15} aria-hidden="true" />
              {copy(language, "verification")}
            </a>
          </footer>
        </article>
      </Modal>
    </div>
  );
}
