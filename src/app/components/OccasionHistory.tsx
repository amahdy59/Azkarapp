import { useMemo, useState } from "react";
import type { OccasionState } from "../occasions";
import type { AppLanguage } from "../types";
import { occasionText } from "../i18n/occasions";
import { formatNumerals } from "../formatting";
import { CATEGORIES } from "../content/categories";

export function OccasionHistory({
  state,
  startKey,
  endKey,
  language,
}: {
  state?: OccasionState;
  startKey: string;
  endKey: string;
  language: AppLanguage;
}) {
  const [selected, setSelected] = useState("");
  const events = useMemo(
    () =>
      Object.values(state?.events ?? {})
        .filter((event) => !event.undone && event.dayKey >= startKey && event.dayKey <= endKey)
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt)),
    [state?.events, startKey, endKey],
  );
  const days = [...new Set(events.map((event) => event.dayKey))];
  const currentDay = days.includes(selected) ? selected : days[0];
  const title = occasionText(language, "history");
  return (
    <section
      className="mt-4 space-y-3 rounded-2xl border border-border bg-card p-4"
      aria-label={title}
      data-testid="occasion-history"
    >
      <h2 className="text-lg font-bold">
        {title} · {formatNumerals(events.length, language)}
      </h2>
      {days.length === 0 ? (
        <p>{occasionText(language, "empty")}</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {days.map((day) => (
              <button
                type="button"
                key={day}
                aria-pressed={day === currentDay}
                className="min-h-11 rounded-xl border border-border px-3 text-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                onClick={() => setSelected(day)}
              >
                {new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(new Date(`${day}T12:00:00`))} ·{" "}
                {formatNumerals(events.filter((event) => event.dayKey === day).length, language)}
              </button>
            ))}
          </div>
          <ul className="space-y-2">
            {events
              .filter((event) => event.dayKey === currentDay)
              .map((event) => {
                const category = CATEGORIES.find((item) => item.id === event.category)!;
                return (
                  <li key={event.id} className="rounded-xl bg-muted p-3">
                    <details>
                      <summary className="min-h-11 cursor-pointer py-2 font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                        {language === "ar" ? category.nameArabic : category.name} ·{" "}
                        {new Intl.DateTimeFormat(language, { timeStyle: "short" }).format(new Date(event.completedAt))}
                      </summary>
                      <p className="text-sm">
                        {occasionText(language, "scope")}: {formatNumerals(event.selected.length, language)}
                      </p>
                    </details>
                  </li>
                );
              })}
          </ul>
        </>
      )}
      {Object.values(state?.active ?? {}).map(
        (round) =>
          round && (
            <p key={round.id} className="text-sm text-muted-foreground">
              {occasionText(language, "active")} ·{" "}
              {language === "ar"
                ? CATEGORIES.find((c) => c.id === round.category)?.nameArabic
                : CATEGORIES.find((c) => c.id === round.category)?.name}
              : {formatNumerals(Object.values(round.counts).filter((count) => count > 0).length, language)} /{" "}
              {formatNumerals(round.selected.length, language)}
            </p>
          ),
      )}
    </section>
  );
}
