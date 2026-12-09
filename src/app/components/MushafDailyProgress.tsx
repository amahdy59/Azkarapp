import type { CSSProperties } from "react";
import type { AppLanguage } from "../types";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import { Check } from "./icons";
import { ProgressBar } from "./ProgressBar";
import "./mushaf-daily-progress.css";

/** The reader owns the daily goal, recorded pages, and plan dialog. */
export function MushafDailyProgress({
  language,
  read,
  goal,
  complete,
  compact = false,
  onOpenPlan,
}: {
  language: AppLanguage;
  read: number;
  goal: number;
  complete: boolean;
  compact?: boolean;
  onOpenPlan?: () => void;
}) {
  if (goal <= 0) return null;
  const label = readerOptionsText(language, "dailyProgress");
  const count = readerOptionsText(language, "dailyPages", {
    read: formatNumerals(read, language),
    goal: formatNumerals(goal, language),
  });
  const compactCount = `${formatNumerals(read, language)} / ${formatNumerals(goal, language)}`;
  const summary = complete ? t(language, "mushaf.wirdCompleteShort") : `${label} · ${count}`;
  return (
    <div
      className="mushaf-daily-progress"
      data-compact={compact}
      data-testid="mushaf-daily-progress"
      dir={language === "ar" ? "rtl" : "ltr"}
      style={
        compact
          ? ({ "--mushaf-goal-percent": `${Math.min(100, Math.max(0, (read / goal) * 100))}%` } as CSSProperties)
          : undefined
      }
    >
      <button
        type="button"
        className="mushaf-daily-progress-action"
        onClick={onOpenPlan}
        aria-label={`${summary} · ${readerOptionsText(language, "openPlan")}`}
        aria-haspopup="dialog"
      >
        <span className="mushaf-daily-progress-summary" aria-hidden="true">
          {complete && <Check size={14} aria-hidden="true" />}
          <span>{readerOptionsText(language, "dailyShort")}</span>
          <bdi dir="ltr">{compactCount}</bdi>
        </span>
        {compact && (
          <span className="mushaf-daily-progress-ring" aria-hidden="true">
            <svg viewBox="0 0 32 32" focusable="false">
              <circle className="mushaf-goal-ring-track" cx="16" cy="16" r="13" />
              <circle
                className="mushaf-goal-ring-fill"
                cx="16"
                cy="16"
                r="13"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 * (1 - Math.min(1, Math.max(0, read / goal)))}
                strokeLinecap={read > 0 ? "round" : "butt"}
              />
            </svg>
            {complete && <Check size={12} aria-hidden="true" />}
          </span>
        )}
      </button>
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {summary}
      </span>
      <ProgressBar
        value={read}
        max={goal}
        height={3}
        aria-label={label}
        aria-valuetext={complete ? `${summary} · ${count}` : count}
        direction={language === "ar" ? "rtl" : "ltr"}
        animateOnMount={false}
        className="mushaf-daily-progress-track"
        trackColor="var(--border)"
      />
    </div>
  );
}
