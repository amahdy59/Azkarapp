import { ProgressBar } from "./ProgressBar";
import { Button } from "./ui/button";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import type { QuranWordMilestone } from "../learning/quranWordMilestones";
import type { AppLanguage } from "../types";
import vocabularyArt from "../../assets/vocabulary-pen.webp";

export function QuranWordMilestones({
  language,
  direction,
  milestones,
  onPractice,
  onReview,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  milestones: readonly QuranWordMilestone[];
  onPractice?: () => void;
  onReview?: () => void;
}) {
  if (!milestones.some(({ best }) => best > 0)) return null;
  return (
    <section
      className="progress-summary-card quran-word-milestones"
      aria-labelledby="quran-word-milestones-title"
      data-testid="quran-word-milestones"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="quran-word-milestones-title" className="text-lg font-bold">
            {t(language, "progress.vocabularyMilestones")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t(language, "progress.vocabularyMilestonesDesc")}</p>
        </div>
        <span className="rounded-full border border-border px-2.5 py-1 text-xs font-semibold">
          {t(language, "progress.privateProgress")}
        </span>
      </div>
      <div className="mt-4 grid gap-3">
        {milestones.map((milestone) => {
          const practice = milestone.id === "practice";
          const label = t(language, practice ? "progress.vocabularyPractice" : "progress.vocabularyRecall");
          const count = formatNumerals(milestone.current, language);
          const target = milestone.target === null ? null : formatNumerals(milestone.target, language);
          const best = formatNumerals(milestone.best, language);
          const earned = milestone.earned
            .map((tier) => formatNumerals(tier, language))
            .join(language === "ar" ? "، " : ", ");
          const action = practice ? onPractice : onReview;
          return (
            <details
              key={milestone.id}
              className="min-w-0 rounded-2xl border border-border"
              data-testid={`vocabulary-${milestone.id}`}
            >
              <summary className="vocabulary-milestone-summary cursor-pointer rounded-2xl p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                <img src={vocabularyArt} alt="" width={56} height={56} className="size-14 shrink-0 rounded-full" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{label}</span>
                  <span className="mt-1 block text-sm" data-testid={`vocabulary-count-${milestone.id}`}>
                    {t(language, practice ? "progress.vocabularyDays" : "progress.vocabularyWords").replace(
                      "{count}",
                      count,
                    )}
                    {target && ` · ${t(language, "progress.vocabularyNext").replace("{count}", target)}`}
                  </span>
                  <ProgressBar
                    value={Math.min(milestone.current, milestone.target ?? milestone.current)}
                    max={milestone.target ?? milestone.current}
                    direction={direction}
                    aria-label={label}
                    aria-valuetext={count}
                    height={5}
                    className="mt-2"
                  />
                </span>
              </summary>
              <div className="space-y-3 border-t border-border p-3 text-sm">
                <p>{t(language, practice ? "progress.vocabularyPracticeRule" : "progress.vocabularyRecallRule")}</p>
                {practice && <p>{t(language, "progress.vocabularyBest").replace("{count}", best)}</p>}
                <p>
                  {t(language, "progress.vocabularyEarned")} {earned || t(language, "progress.vocabularyNotYet")}
                </p>
                {milestone.target === null && <p>{t(language, "progress.vocabularyAllReached")}</p>}
                {action && (
                  <Button className="min-h-11 h-auto whitespace-normal text-start" variant="outline" onClick={action}>
                    {t(language, practice ? "progress.vocabularyOpenQuiz" : "progress.vocabularyOpenReviews")}
                  </Button>
                )}
              </div>
            </details>
          );
        })}
      </div>
      <p className="mt-4 text-sm leading-relaxed">
        <strong className="me-1">{t(language, "progress.ikhlasLabel")} ·</strong>
        {t(language, "progress.ikhlasReminder")}
      </p>
    </section>
  );
}
