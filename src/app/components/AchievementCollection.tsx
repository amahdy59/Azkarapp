import { useId } from "react";
import { t } from "../i18n";
import { achievementText } from "../i18n/achievements";
import { formatNumerals } from "../formatting";
import { getProgressDayKey, shiftProgressDayKey } from "../progress";
import type { AppLanguage } from "../types";
import type { ProgressAchievementId } from "../routing";
import type { QuranWordMilestone } from "../learning/quranWordMilestones";
import type {
  ActivityAchievements,
  ActivityStreakAchievement,
  JuzAchievement,
} from "../achievements/achievementSelectors";
import { ProgressBar } from "./ProgressBar";
import { Button } from "./ui/button";
import { BookOpen, Check, Moon, Sun, Stars } from "./icons";
import readingArt from "../../assets/achievements/reading.webp";
import juzArt from "../../assets/achievements/juz.webp";
import morningArt from "../../assets/achievements/morning.webp";
import eveningArt from "../../assets/achievements/evening.webp";
import vocabularyArt from "../../assets/achievements/vocabulary.webp";

type AchievementCollectionProps = {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  achievements: ActivityAchievements;
  vocabularyMilestones: readonly QuranWordMilestone[];
  completedWordRounds?: number;
  now: Date;
  onPractice?: () => void;
  onReview?: () => void;
  initialAchievement?: ProgressAchievementId;
  onAchievementChange?: (achievement: ProgressAchievementId) => void;
  achievementRecognitionEnabled?: boolean;
  onAchievementRecognitionChange?: (enabled: boolean) => void;
};

type FamilyRow = {
  id: string;
  label: string;
  art: string;
  icon: typeof BookOpen;
  current: number;
  best?: number;
  target: number | null;
  earned: readonly number[];
  days?: readonly string[];
  earnedDates?: Record<number, string>;
  criterion: string;
  action?: { label: string; onClick: () => void };
  detail: "streak" | "juz" | "vocabulary-practice" | "vocabulary-recall";
  source: ActivityStreakAchievement | JuzAchievement | QuranWordMilestone;
};

function localizedNumber(language: AppLanguage, value: number) {
  return formatNumerals(value, language);
}

function progressValue(current: number, target: number | null, best = current) {
  return Math.min(current, (target ?? best) || 1);
}

function dayLabel(language: AppLanguage, key: string) {
  const date = new Date(`${key}T12:00:00`);
  return new Intl.DateTimeFormat(language === "ar" ? "ar" : "en", { weekday: "short" }).format(date) || key;
}

function StreakDetail({
  language,
  achievement,
  now,
}: {
  language: AppLanguage;
  achievement: ActivityStreakAchievement;
  now: Date;
}) {
  const today = new Date(now);
  const todayKey = getProgressDayKey(today);
  const dates = Array.from({ length: 7 }, (_, index) => shiftProgressDayKey(todayKey, index - 6));
  const recorded = new Set(achievement.days);
  const status = dates.map((day) => (
    <li key={day} className="achievement-day-status">
      <span>{dayLabel(language, day)}</span>
      <span>
        {recorded.has(day)
          ? achievementText(language, "recorded")
          : achievementText(language, day > todayKey ? "upcoming" : "missed")}
      </span>
      {recorded.has(day) && <Check size={16} aria-hidden="true" />}
    </li>
  ));
  return (
    <div className="achievement-detail-copy">
      <p>{achievementText(language, achievement.todayComplete ? "todayComplete" : "todayAvailable")}</p>
      <p>{achievementText(language, "personalBest", { count: localizedNumber(language, achievement.best) })}</p>
      <h4>{achievementText(language, "sevenDays")}</h4>
      <ul className="achievement-day-list">{status}</ul>
      <h4>{achievementText(language, "tierHistory")}</h4>
      <ul className="achievement-tier-list">
        {achievement.earned.length ? (
          achievement.earned.map((tier) => (
            <li key={tier}>
              <Check size={16} aria-hidden="true" />
              <span>
                {localizedNumber(language, tier)} {achievementText(language, "reached")}
                {achievement.earnedDates[tier] ? ` · ${achievement.earnedDates[tier]}` : ""}
              </span>
            </li>
          ))
        ) : (
          <li>{achievementText(language, "noHistory")}</li>
        )}
      </ul>
    </div>
  );
}

function JuzDetail({ language, achievement }: { language: AppLanguage; achievement: JuzAchievement }) {
  const recommended = achievement.recommended;
  return (
    <div className="achievement-detail-copy">
      <p>{achievementText(language, "qualifyingJuz")}</p>
      {recommended ? (
        <>
          <p>{achievementText(language, "nearestJuz", { juz: localizedNumber(language, recommended.number) })}</p>
          <p>
            {achievementText(language, "juzPages", {
              recorded: localizedNumber(language, recommended.recordedPages),
              total: localizedNumber(language, recommended.endPage - recommended.startPage + 1),
            })}
          </p>
          <p>
            {achievementText(language, "juzGap", {
              page: localizedNumber(language, recommended.missingPages[0] ?? recommended.startPage),
            })}
          </p>
        </>
      ) : (
        <p>{achievementText(language, "noJuzGap")}</p>
      )}
      <h4>{achievementText(language, "tierHistory")}</h4>
      <ul className="achievement-tier-list">
        {achievement.earned.length ? (
          achievement.earned.map((tier) => (
            <li key={tier}>
              <Check size={16} aria-hidden="true" />
              <span>
                {localizedNumber(language, tier)} {achievementText(language, "reached")}
                {achievement.earnedDates[tier] ? ` · ${achievement.earnedDates[tier]}` : ""}
              </span>
            </li>
          ))
        ) : (
          <li>{achievementText(language, "noHistory")}</li>
        )}
      </ul>
    </div>
  );
}

function VocabularyDetail({
  language,
  milestone,
  practice,
  onAction,
}: {
  language: AppLanguage;
  milestone: QuranWordMilestone;
  practice: boolean;
  onAction?: () => void;
}) {
  const label = practice
    ? achievementText(language, "vocabularyPracticeRule")
    : achievementText(language, "vocabularyRecallRule");
  const earned = milestone.earned.length
    ? milestone.earned.map((tier) => localizedNumber(language, tier)).join(language === "ar" ? "، " : ", ")
    : achievementText(language, "vocabularyNotYet");
  return (
    <div className="achievement-detail-copy">
      <p>{label}</p>
      {practice && (
        <p>{achievementText(language, "vocabularyBest", { count: localizedNumber(language, milestone.best) })}</p>
      )}
      <p>
        {achievementText(language, "vocabularyEarned")} {earned}
      </p>
      {onAction && (
        <Button variant="outline" onClick={onAction}>
          {achievementText(language, practice ? "vocabularyOpenQuiz" : "vocabularyOpenReviews")}
        </Button>
      )}
    </div>
  );
}

function AchievementRow({
  language,
  direction,
  row,
  now,
  onOpen,
  initiallyOpen,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  row: FamilyRow;
  now: Date;
  onOpen?: () => void;
  initiallyOpen?: boolean;
}) {
  const value = progressValue(row.current, row.target, row.best);
  const max = row.target ?? row.best ?? Math.max(1, row.current);
  const rowId = useId();
  return (
    <details
      className="achievement-row"
      open={initiallyOpen}
      data-testid={row.id === "practice" || row.id === "recall" ? `vocabulary-${row.id}` : `achievement-${row.id}`}
    >
      <summary className="achievement-row-summary">
        <img src={row.art} alt="" width={56} height={56} className="achievement-art" />
        <span className="achievement-row-content">
          <span className="achievement-row-heading">
            <row.icon size={19} aria-hidden="true" />
            <span>{row.label}</span>
          </span>
          <span className="achievement-row-count">
            {row.id === "practice" || row.id === "recall" ? (
              <span data-testid={`vocabulary-count-${row.id}`}>
                {localizedNumber(language, row.current)}
                {row.target !== null &&
                  ` · ${achievementText(language, "next", { count: localizedNumber(language, row.target) })}`}
              </span>
            ) : (
              <>
                {localizedNumber(language, row.current)}
                {row.target !== null &&
                  ` · ${achievementText(language, "next", { count: localizedNumber(language, row.target) })}`}
              </>
            )}
          </span>
          <ProgressBar
            value={value}
            max={max}
            direction={direction}
            height={5}
            aria-label={row.label}
            aria-valuetext={localizedNumber(language, row.current)}
          />
        </span>
        <span className="achievement-row-mark" aria-hidden="true">
          ›
        </span>
      </summary>
      <div id={rowId} className="achievement-row-detail">
        <p className="achievement-criterion">{row.criterion}</p>
        {row.detail === "streak" && (
          <StreakDetail language={language} achievement={row.source as ActivityStreakAchievement} now={now} />
        )}
        {row.detail === "juz" && <JuzDetail language={language} achievement={row.source as JuzAchievement} />}
        {row.detail === "vocabulary-practice" && (
          <VocabularyDetail
            language={language}
            milestone={row.source as QuranWordMilestone}
            practice
            onAction={row.action?.onClick}
          />
        )}
        {row.detail === "vocabulary-recall" && (
          <VocabularyDetail
            language={language}
            milestone={row.source as QuranWordMilestone}
            practice={false}
            onAction={row.action?.onClick}
          />
        )}
        {row.action && row.detail !== "vocabulary-practice" && row.detail !== "vocabulary-recall" && (
          <Button variant="outline" onClick={row.action.onClick}>
            {row.action.label}
          </Button>
        )}
        {onOpen && row.detail !== "vocabulary-practice" && row.detail !== "vocabulary-recall" && (
          <Button variant="outline" onClick={onOpen}>
            {achievementText(language, "viewDetails")}
          </Button>
        )}
      </div>
    </details>
  );
}

export function AchievementCollection({
  language,
  direction,
  achievements,
  vocabularyMilestones,
  completedWordRounds = 0,
  now,
  onPractice,
  onReview,
  initialAchievement,
  onAchievementChange,
  achievementRecognitionEnabled = true,
  onAchievementRecognitionChange,
}: AchievementCollectionProps) {
  const practice = vocabularyMilestones.find((milestone) => milestone.id === "practice");
  const recall = vocabularyMilestones.find((milestone) => milestone.id === "recall");
  const rows: FamilyRow[] = [
    {
      id: "reading",
      label: achievementText(language, "readingLabel"),
      art: readingArt,
      icon: BookOpen,
      current: achievements.reading.current,
      best: achievements.reading.best,
      target: achievements.reading.target,
      earned: achievements.reading.earned,
      days: achievements.reading.days,
      earnedDates: achievements.reading.earnedDates,
      criterion: achievementText(language, "qualifyingReading"),
      detail: "streak",
      source: achievements.reading,
    },
    {
      id: "juz",
      label: achievementText(language, "juzLabel"),
      art: juzArt,
      icon: Stars,
      current: achievements.juz.current,
      target: achievements.juz.target,
      earned: achievements.juz.earned,
      earnedDates: achievements.juz.earnedDates,
      criterion: achievementText(language, "qualifyingJuz"),
      detail: "juz",
      source: achievements.juz,
    },
    {
      id: "morning",
      label: achievementText(language, "morningLabel"),
      art: morningArt,
      icon: Sun,
      current: achievements.morning.current,
      best: achievements.morning.best,
      target: achievements.morning.target,
      earned: achievements.morning.earned,
      earnedDates: achievements.morning.earnedDates,
      criterion: achievementText(language, "qualifyingMorning"),
      detail: "streak",
      source: achievements.morning,
    },
    {
      id: "evening",
      label: achievementText(language, "eveningLabel"),
      art: eveningArt,
      icon: Moon,
      current: achievements.evening.current,
      best: achievements.evening.best,
      target: achievements.evening.target,
      earned: achievements.evening.earned,
      earnedDates: achievements.evening.earnedDates,
      criterion: achievementText(language, "qualifyingEvening"),
      detail: "streak",
      source: achievements.evening,
    },
  ];
  if (practice)
    rows.push({
      id: "practice",
      label: achievementText(language, "practiceLabel"),
      art: vocabularyArt,
      icon: BookOpen,
      current: practice.current,
      best: practice.best,
      target: practice.target,
      earned: practice.earned,
      criterion: achievementText(language, "vocabularyPracticeRule"),
      detail: "vocabulary-practice",
      source: practice,
      action: onPractice ? { label: achievementText(language, "vocabularyOpenQuiz"), onClick: onPractice } : undefined,
    });
  if (recall)
    rows.push({
      id: "recall",
      label: achievementText(language, "recallLabel"),
      art: vocabularyArt,
      icon: BookOpen,
      current: recall.current,
      best: recall.best,
      target: recall.target,
      earned: recall.earned,
      criterion: achievementText(language, "vocabularyRecallRule"),
      detail: "vocabulary-recall",
      source: recall,
      action: onReview ? { label: achievementText(language, "vocabularyOpenReviews"), onClick: onReview } : undefined,
    });
  const primaryRows = rows.filter((row) => row.id !== "practice" && row.id !== "recall");
  const vocabularyRows = rows.filter((row) => row.id === "practice" || row.id === "recall");
  return (
    <section
      className="progress-summary-card achievement-collection"
      data-testid="achievement-collection"
      aria-labelledby="achievement-collection-title"
    >
      <div className="achievement-collection-header">
        <div>
          <h2 id="achievement-collection-title" className="text-lg font-bold">
            {achievementText(language, "collection")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{achievementText(language, "collectionHelp")}</p>
        </div>
        <span className="achievement-private-label">{achievementText(language, "private")}</span>
      </div>
      <div className="achievement-rows">
        {primaryRows.map((row) => (
          <AchievementRow
            key={row.id}
            language={language}
            direction={direction}
            row={row}
            now={now}
            initiallyOpen={initialAchievement === row.id}
            onOpen={onAchievementChange ? () => onAchievementChange(row.id as ProgressAchievementId) : undefined}
          />
        ))}
      </div>
      {onAchievementRecognitionChange && (
        <label className="mt-4 flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={achievementRecognitionEnabled}
            onChange={(event) => onAchievementRecognitionChange(event.target.checked)}
          />
          <span>{achievementText(language, "recognitionPreference")}</span>
        </label>
      )}
      {achievementRecognitionEnabled && completedWordRounds > 0 && (
        <article className="achievement-row" data-testid="achievement-word-explorer">
          <div className="achievement-row-summary">
            <img src={vocabularyArt} alt="" width={56} height={56} className="achievement-art" />
            <div className="achievement-row-content">
              <h3 className="achievement-row-heading">{t(language, "wordQuiz.roundBadge")}</h3>
              <p className="achievement-row-count">
                {t(language, "wordQuiz.roundsCompleted", { count: localizedNumber(language, completedWordRounds) })}
              </p>
            </div>
          </div>
        </article>
      )}
      {vocabularyRows.some((row) => (row.best ?? 0) > 0) && (
        <div className="achievement-rows" data-testid="quran-word-milestones">
          {vocabularyRows.map((row) => (
            <AchievementRow key={row.id} language={language} direction={direction} row={row} now={now} />
          ))}
        </div>
      )}
      <p className="achievement-ikhlas-note">
        <strong>{achievementText(language, "ikhlasLabel")}</strong> · {achievementText(language, "ikhlasReminder")}
      </p>
    </section>
  );
}
