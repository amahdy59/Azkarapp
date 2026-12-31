import { useId } from "react";
import { useNow } from "../hooks/useNow";
import { dailyLearningCT as copy } from "../i18n/dailyLearningC";
import { dailyHadithTarget } from "../learning/dailyLearningHadith";
import type { AppLanguage } from "../types";
import { Button } from "./ui/button";
import { BookOpen } from "./icons";
import { HomeCard } from "./HomeCard";
import "./daily-learning-c.css";

export function DailyLearningSection({ language, onOpenPage }: { language: AppLanguage; onOpenPage?: () => void }) {
  const id = useId();
  const now = useNow();
  const current = dailyHadithTarget(now);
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
            {copy(language, "hadith")}
          </h2>
        </div>
        <BookOpen aria-hidden="true" className="shrink-0 text-primary" size={24} />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{copy(language, "description")}</p>
      <Button
        className="mt-4 w-full"
        onClick={() => {
          if (current) onOpenPage?.();
        }}
        disabled={!current}
      >
        {copy(language, "read")}
      </Button>
    </HomeCard>
  );
}
