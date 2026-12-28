import { deriveActivityAchievements } from "../achievements/achievementSelectors";
import { dashboardText } from "../i18n/progressDashboard";
import type { AppLanguage, DailyCollectionCompletion, QuranWirdPlan } from "../types";
import { BookOpen, Moon, Sun, Stars } from "./icons";

type ActivityBadgesProps = {
  language: AppLanguage;
  history: Record<string, number[]>;
  completions: DailyCollectionCompletion[];
  now: Date;
  boundaryHour: number;
  plan?: QuranWirdPlan;
};

export function ActivityBadges({ language, history, completions, now, boundaryHour, plan }: ActivityBadgesProps) {
  const achievements = deriveActivityAchievements(history, completions, now, boundaryHour, plan);
  const items = [
    {
      id: "reading",
      label: dashboardText(language, "badgeReading"),
      icon: BookOpen,
      current: achievements.reading.current,
      earned: achievements.reading.earned,
      target: achievements.reading.target,
    },
    {
      id: "morning",
      label: dashboardText(language, "badgeMorning"),
      icon: Sun,
      current: achievements.morning.current,
      earned: achievements.morning.earned,
      target: achievements.morning.target,
    },
    {
      id: "evening",
      label: dashboardText(language, "badgeEvening"),
      icon: Moon,
      current: achievements.evening.current,
      earned: achievements.evening.earned,
      target: achievements.evening.target,
    },
    {
      id: "juz",
      label: dashboardText(language, "badgeJuz"),
      icon: Stars,
      current: achievements.juz.current,
      earned: achievements.juz.earned,
      target: achievements.juz.target,
    },
  ] as const;

  return (
    <section className="mb-6" data-testid="activity-badges" aria-labelledby="activity-badges-heading">
      <div className="mb-3">
        <h2 id="activity-badges-heading" className="text-lg font-bold text-foreground">
          {dashboardText(language, "badges")}
        </h2>
        <p className="text-sm text-muted-foreground">{dashboardText(language, "badgesHelp")}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map(({ id, label, icon: Icon, current, earned, target }) => (
          <article
            key={id}
            data-testid={`activity-badge-${id}`}
            className="rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="mb-3 flex items-center gap-2 text-primary">
              <Icon size={20} aria-hidden="true" />
              <h3 className="font-semibold text-foreground">{label}</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              {dashboardText(language, "badgeEarned", { count: earned.length })}
            </p>
            <p className="mt-1 text-sm text-foreground">
              {dashboardText(language, "badgeCurrent", { count: current })}
            </p>
            {target !== null && (
              <p className="mt-1 text-xs text-muted-foreground">
                {dashboardText(language, "badgeNext", { count: target })}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
