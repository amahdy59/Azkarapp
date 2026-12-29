import { useId, useState } from "react";
import { useNow } from "../hooks/useNow";
import { dailyLearningCT as copy } from "../i18n/dailyLearningC";
import { dailyHadithTarget, type DailyHadithTarget } from "../learning/dailyLearningHadith";
import type { AppLanguage } from "../types";
import { Button } from "./ui/button";
import { BookOpen } from "./icons";
import { HomeCard } from "./HomeCard";
import { Modal, SheetHeader } from "./ResponsiveSheet";
import { DailyHadithReading } from "./DailyHadithReading";
import "./daily-learning-c.css";

export function DailyLearningSection({ language, onOpenPage }: { language: AppLanguage; onOpenPage?: () => void }) {
  const id = useId();
  const now = useNow();
  const current = dailyHadithTarget(now);
  // Freeze this exact identity while open, including across midnight and locale changes.
  const [opened, setOpened] = useState<DailyHadithTarget>();
  return (
    <HomeCard
      elevation="flat"
      padding="md"
      className="daily-learning-card my-4 max-w-2xl"
      aria-labelledby={id}
      data-testid="daily-learning"
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 id={id} className="text-title font-extrabold">
            {copy(language, "title")}
          </h2>
        </div>
        <BookOpen aria-hidden="true" className="shrink-0 text-primary" size={24} />
      </div>
      <div className="mt-4">
        <section className="daily-learning-choice">
          <div>
            <h3>{copy(language, "hadith")}</h3>
            <p className="text-sm text-muted-foreground">{copy(language, "description")}</p>
          </div>
          <Button
            className="w-full"
            onClick={() => {
              if (current) setOpened(current);
            }}
            disabled={!current}
            aria-haspopup="dialog"
          >
            {copy(language, "read")}
          </Button>
          {onOpenPage && (
            <Button className="daily-learning-page-link" variant="ghost" onClick={onOpenPage}>
              {copy(language, "openFullPage")}
            </Button>
          )}
        </section>
      </div>
      <Modal
        open={!!opened}
        onClose={() => setOpened(undefined)}
        title={copy(language, "hadith")}
        language={language}
        direction={language === "ar" ? "rtl" : "ltr"}
        showCloseButton={false}
        protectedSurface
        className="daily-hadith-dialog"
      >
        <SheetHeader
          title={copy(language, "hadith")}
          icon={<BookOpen size={22} aria-hidden="true" />}
          onClose={() => setOpened(undefined)}
          closeAriaLabel={copy(language, "close")}
          language={language}
        />
        <div
          className="daily-hadith-body"
          role="region"
          aria-label={copy(language, "hadith")}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- The named reading scrollport supports keyboard scrolling.
          tabIndex={0}
          key={opened ? `${opened.packId}/${opened.itemId}` : "closed"}
        >
          {opened && <DailyHadithReading language={language} target={opened} />}
        </div>
      </Modal>
    </HomeCard>
  );
}
