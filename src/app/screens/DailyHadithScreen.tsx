import { useMemo } from "react";
import { Header } from "../components/LayoutShells";
import { ScreenContainer } from "../components/ScreenContainer";
import { DailyHadithReading } from "../components/DailyHadithReading";
import { dailyHadithTarget } from "../learning/dailyLearningHadith";
import { useNow } from "../hooks/useNow";
import type { AppLanguage } from "../types";
import { dailyLearningCT as copy } from "../i18n/dailyLearningC";
import "../components/daily-learning-c.css";

export function DailyHadithScreen({
  language,
  direction,
  onBack,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  onBack: () => void;
}) {
  const now = useNow();
  const target = useMemo(() => dailyHadithTarget(now), [now]);
  return (
    <ScreenContainer dir={direction} screenName={copy(language, "hadith")} className="daily-hadith-page">
      <div className="daily-hadith-page-shell">
        <Header title={copy(language, "hadith")} language={language} onBack={onBack} elevateOnScroll={false} />
        <main className="daily-hadith-page-body">
          {target ? (
            <DailyHadithReading language={language} target={target} />
          ) : (
            <p role="status">{copy(language, "unavailable")}</p>
          )}
        </main>
      </div>
    </ScreenContainer>
  );
}
