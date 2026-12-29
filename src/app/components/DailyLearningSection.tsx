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
              if (current) onOpenPage?.();
            }}
            disabled={!current}
          >
            {copy(language, "read")}
          </Button>
        </section>
      </div>
    </HomeCard>
  );
}
