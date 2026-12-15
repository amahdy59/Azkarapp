import { formatNumerals } from "../formatting";
import { tajweedGuideText } from "../i18n/tajweedGuide";
import type { AppLanguage } from "../types";
import { ChevronLeft, ChevronRight } from "./icons";

export interface TajweedOccurrenceBarProps {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  occurrenceCount: number;
  occurrenceIndex: number;
  onStepOccurrence: (delta: -1 | 1) => void;
  onClear?: () => void;
  className?: string;
  role?: "region";
  barTestId: string;
  prevTestId: string;
  nextTestId: string;
}

export function TajweedSwatch({ symbol, color, testId }: { symbol: string; color?: string; testId?: string }) {
  return (
    <span
      className="mushaf-tajweed-swatch"
      style={color ? { color, borderColor: color } : undefined}
      data-testid={testId}
      aria-hidden="true"
    >
      {symbol}
    </span>
  );
}

export function TajweedOccurrenceBar({
  language,
  direction,
  occurrenceCount,
  occurrenceIndex,
  onStepOccurrence,
  onClear,
  className = "",
  role,
  barTestId,
  prevTestId,
  nextTestId,
}: TajweedOccurrenceBarProps) {
  const PrevIcon = direction === "rtl" ? ChevronRight : ChevronLeft;
  const NextIcon = direction === "rtl" ? ChevronLeft : ChevronRight;
  const tx = (k: Parameters<typeof tajweedGuideText>[1], p?: Record<string, string | number>) =>
    tajweedGuideText(language, k, p);
  const progress =
    occurrenceCount > 0
      ? tx("occurrenceProgress", {
          current: formatNumerals(occurrenceIndex + 1, language),
          total: formatNumerals(occurrenceCount, language),
        })
      : tx("occurrenceNone");

  return (
    <div
      className={className}
      data-testid={barTestId}
      role={role}
      aria-label={role ? tx("occurrenceLabel") : undefined}
    >
      <span className="text-xs font-semibold">{progress}</span>
      <div className="flex items-center gap-1">
        {(
          [
            [-1, PrevIcon, tx("occurrencePrev"), prevTestId],
            [1, NextIcon, tx("occurrenceNext"), nextTestId],
          ] as const
        ).map(([delta, Icon, aria, id]) => (
          <button
            key={id}
            type="button"
            onClick={() => onStepOccurrence(delta)}
            disabled={occurrenceCount === 0}
            aria-label={aria}
            data-testid={id}
            className="mushaf-tajweed-chip bg-card px-2 disabled:opacity-40"
          >
            <Icon size={16} aria-hidden="true" />
          </button>
        ))}
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            data-testid="tajweed-focus-clear"
            className="mushaf-tajweed-chip bg-card"
          >
            {tx("focusClear")}
          </button>
        )}
      </div>
    </div>
  );
}
