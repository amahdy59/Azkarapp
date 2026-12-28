import { useId, useState } from "react";
import { useNow } from "../hooks/useNow";
import { dailyLearningCT as copy } from "../i18n/dailyLearningC";
import { dailyHadithTarget, type DailyHadithTarget } from "../learning/dailyLearningHadith";
import type { AppLanguage } from "../types";
import { Button } from "./ui/button";
import { BookOpen } from "./icons";
import { HomeCard } from "./HomeCard";
import { Modal, SheetHeader } from "./ResponsiveSheet";
import { DailyAyahReading } from "./DailyAyahReading";
import { dailyAyahTarget, type OpenDailyAyah, type DailyAyahTarget } from "../learning/dailyLearningAyah";
import { DailyHadithReading } from "./DailyHadithReading";
import "./daily-learning-c.css";
<<<<<<< HEAD
import { WeeklyStoryCard } from "./WeeklyStoryCard";
=======
>>>>>>> codex/parallel-integration-20261227

export function DailyLearningSection({ language, onOpenAyah }: { language: AppLanguage; onOpenAyah?: OpenDailyAyah }) {
  const id = useId();
  const now = useNow();
  const current = dailyHadithTarget(now);
  const ayah = dailyAyahTarget(now);
  const [openedAyah, setOpenedAyah] = useState<DailyAyahTarget>();
  // Freeze this exact identity while open, including across midnight and locale changes.
  const [opened, setOpened] = useState<DailyHadithTarget>();
  return (
    <HomeCard
      elevation="flat"
      padding="md"
<<<<<<< HEAD
      className="daily-learning-card my-4 max-w-2xl"
      aria-labelledby={id}
      data-testid="daily-learning"
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">{copy(language, "title")}</p>
          <h2 id={id} className="mt-1 text-title font-extrabold">
            {copy(language, "title")}
          </h2>
        </div>
        <BookOpen aria-hidden="true" className="shrink-0 text-primary" size={24} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <section className="daily-learning-choice">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <BookOpen aria-hidden="true" />
              {copy(language, "hadith")}
            </h3>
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
        </section>
        <section className="daily-learning-choice">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <BookOpen aria-hidden="true" />
              {copy(language, "ayah")}
            </h3>
            <p className="text-sm text-muted-foreground">{copy(language, "ayahDescription")}</p>
          </div>
          <Button
            className="w-full"
            variant="outline"
            onClick={() => {
              if (ayah) setOpenedAyah(ayah);
            }}
            disabled={!ayah}
            aria-haspopup="dialog"
          >
            {copy(language, "readAyah")}
          </Button>
        </section>
      </div>
      <WeeklyStoryCard language={language} />
=======
      className="my-4 max-w-2xl"
      aria-labelledby={id}
      data-testid="daily-learning"
    >
      <h2 id={id} className="text-title font-bold">
        {copy(language, "title")}
      </h2>
      <div className="mt-4 space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <BookOpen aria-hidden="true" />
          {copy(language, "hadith")}
        </h3>
        <p className="text-sm text-muted-foreground">{copy(language, "description")}</p>
        <Button
          onClick={() => {
            if (current) setOpened(current);
          }}
          disabled={!current}
          aria-haspopup="dialog"
        >
          {copy(language, "read")}
        </Button>
      </div>
      <div className="mt-4 space-y-3 border-t border-border pt-4">
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <BookOpen aria-hidden="true" />
          {copy(language, "ayah")}
        </h3>
        <p className="text-sm text-muted-foreground">{copy(language, "ayahDescription")}</p>
        <Button
          variant="outline"
          onClick={() => {
            if (ayah) setOpenedAyah(ayah);
          }}
          disabled={!ayah}
          aria-haspopup="dialog"
        >
          {copy(language, "readAyah")}
        </Button>
      </div>
>>>>>>> codex/parallel-integration-20261227
      <Modal
        open={!!openedAyah}
        onClose={() => setOpenedAyah(undefined)}
        title={copy(language, "ayah")}
        language={language}
        direction={language === "ar" ? "rtl" : "ltr"}
        showCloseButton={false}
        protectedSurface
        className="daily-hadith-dialog"
      >
        <SheetHeader
          title={copy(language, "ayah")}
          onClose={() => setOpenedAyah(undefined)}
          closeAriaLabel={copy(language, "close")}
          language={language}
        />
        <div
          className="daily-hadith-body"
          role="region"
          aria-label={copy(language, "ayah")}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- The named reading scrollport supports keyboard scrolling.
          tabIndex={0}
        >
          {openedAyah && (
            <DailyAyahReading
              language={language}
              target={openedAyah}
              onOpenAyah={
                onOpenAyah
                  ? (page, verseKey) => {
                      setOpenedAyah(undefined);
                      onOpenAyah(page, verseKey);
                    }
                  : undefined
              }
            />
          )}
        </div>
      </Modal>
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
<<<<<<< HEAD
          icon={<BookOpen size={22} aria-hidden="true" />}
=======
>>>>>>> codex/parallel-integration-20261227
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
