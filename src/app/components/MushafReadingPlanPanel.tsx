import { useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { AppLanguage, QuranReadingEvent, QuranReadingPosition, QuranWirdPlan } from "../types";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import { readingPlanText } from "../i18n/mushafReadingPlan";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import { getQuranWirdDayProgress, getQuranWirdGoal, getQuranWirdSection } from "../screens/quranWirdGoal";
import { computeQuranProgressStats } from "../screens/quranProgressStats";
import { currentSaturdayWeekKeys } from "../screens/quranWirdWeek";
import { QuranWirdScreen, planLabel } from "../screens/QuranWirdScreen";
import { Button } from "./ui/button";
import { BookOpen, Check, SlidersHorizontal, Undo } from "./icons";
import { ProgressBar } from "./ProgressBar";
import "./mushaf-reading-plan.css";

/** Visit-local presentation; App remains the owner of every recorded change. */
export function MushafReadingPlanPanel({
  language,
  direction,
  plan,
  position,
  history,
  dailyGoals,
  todayKey,
  now,
  calendarType,
  progressDayStartHour,
  lastReadingEvent,
  onUndo,
  finalPages,
  onRecordPages,
  onPlanChange,
  onResume,
  onClose,
}: {
  language: AppLanguage;
  direction: "rtl" | "ltr";
  plan: QuranWirdPlan;
  position: QuranReadingPosition;
  history: Record<string, number[]>;
  dailyGoals: Record<string, number>;
  todayKey: string;
  now: Date;
  calendarType: "hijri" | "gregorian";
  progressDayStartHour: number;
  lastReadingEvent?: QuranReadingEvent;
  onUndo?: () => void;
  finalPages?: readonly number[];
  onRecordPages?: (dayKey: string, pages: number[], goal: number) => void;
  onPlanChange?: (plan: QuranWirdPlan) => void;
  onResume?: (page: number) => void;
  onClose: () => void;
}) {
  const remainingFinalPages = finalPages?.filter((page) => !history[todayKey]?.includes(page)) ?? [];
  const [editing, setEditing] = useState(false);
  const [pageInput, setPageInput] = useState("");
  const [notice, setNotice] = useState("");
  const editButton = useRef<HTMLButtonElement>(null);
  const resumeButton = useRef<HTMLButtonElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const number = (value: number) => formatNumerals(value, language);
  const text = (key: Parameters<typeof readingPlanText>[1], values?: Record<string, string>) =>
    readingPlanText(language, key, values);
  const progress = getQuranWirdDayProgress(plan, history, todayKey);
  const goalResult = getQuranWirdGoal(plan, history, todayKey);
  const section = getQuranWirdSection(plan, history, todayKey);
  const stats = computeQuranProgressStats(plan, history, position);
  const free = plan.kind === "free";
  const repeating = plan.kind === "repeating";
  const scoped = !repeating && plan.startPage !== undefined && plan.targetPage !== undefined;
  const total = scoped ? stats.planTotalPages : 604;
  const completed = scoped ? stats.planPagesCompleted : stats.totalUniquePagesRead;
  const week = currentSaturdayWeekKeys(now, progressDayStartHour);
  const dayData = week.map((key) => {
    const day = getQuranWirdDayProgress(plan, history, key);
    const eligible = !plan.startedDayKey || key >= plan.startedDayKey;
    const goal = eligible ? (dailyGoals[key] ?? (free ? 0 : day.goal)) : 0;
    const label = new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en", { weekday: "short" }).format(
      new Date(`${key}T12:00:00`),
    );
    return { key, read: day.read, goal, label };
  });
  const weekScale = Math.max(
    1,
    ...dayData.filter((day) => day.key <= todayKey).map((day) => Math.max(day.read, day.goal)),
  );
  const canUndo = onUndo && lastReadingEvent?.dayKey === todayKey && lastReadingEvent.pages.length > 0;
  const closeEditor = () => {
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true }));
  };

  if (editing && onPlanChange)
    return (
      <div className="mushaf-plan-editor" ref={editor}>
        <QuranWirdScreen
          embeddedPlanEditor
          language={language}
          direction={direction}
          calendarType={calendarType}
          position={position}
          plan={plan}
          wirdHistory={history}
          quranWirdDailyGoals={dailyGoals}
          progressDayStartHour={progressDayStartHour}
          onPlanChange={onPlanChange}
          onEditorClose={closeEditor}
          onBack={closeEditor}
          onContinue={onClose}
          onUndoReadingEvent={onUndo ?? (() => {})}
        />
      </div>
    );

  return (
    <div className="mushaf-plan-panel" data-testid="mushaf-plan-overview">
      <div className="mushaf-plan-body">
        <section className="mushaf-plan-today" aria-label={text("today")}>
          {!free && progress.goal > 0 && (
            <div
              className="mushaf-plan-ring"
              role="progressbar"
              aria-label={text("today")}
              aria-valuemin={0}
              aria-valuemax={Math.max(1, progress.goal)}
              aria-valuenow={Math.min(progress.read, progress.goal)}
              aria-valuetext={text("total", { read: number(progress.read), total: number(progress.goal) })}
            >
              <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
                <circle className="mushaf-plan-ring-track" cx="60" cy="60" r="52" />
                <circle
                  className="mushaf-plan-ring-fill"
                  cx="60"
                  cy="60"
                  r="52"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 * (1 - Math.min(1, progress.read / Math.max(1, progress.goal)))}
                />
              </svg>
              <span aria-hidden="true">
                <strong>{number(progress.read)}</strong>
                <small>{text("pages")}</small>
              </span>
            </div>
          )}
          {(free || progress.goal <= 0) && (
            <span className="mushaf-plan-free-icon" aria-hidden="true">
              <BookOpen size={36} />
            </span>
          )}
          <div className="mushaf-plan-today-copy">
            <p className="text-sm font-semibold text-muted-foreground">{text("today")}</p>
            <h3 className="text-lg font-extrabold">
              {free
                ? t(language, "mushaf.freeReadingActive")
                : goalResult.expired
                  ? t(language, "mushaf.planExpired")
                  : progress.goal <= 0
                    ? text(goalResult.remainingPages === 0 ? "planComplete" : "noGoal")
                    : progress.complete
                      ? text("complete")
                      : text("remaining", { count: number(progress.remaining) })}
            </h3>
            <p className="text-sm text-muted-foreground">
              {free || progress.goal <= 0 ? text("saved") : text("goal", { goal: number(progress.goal) })}
            </p>
            {section?.nextPage !== undefined && (
              <p className="text-sm text-muted-foreground">
                {t(language, "mushaf.todaySectionPages", { start: number(section.start), end: number(section.end) })}
              </p>
            )}
            {!free && progress.complete && <Check className="text-primary" size={20} aria-hidden="true" />}
          </div>
        </section>

        <section className="mushaf-plan-section" aria-label={text("plan")}>
          <div className="mushaf-plan-section-heading">
            <div>
              <p className="text-sm text-muted-foreground">{text("plan")}</p>
              <h3 className="text-base font-bold">{planLabel(language, plan)}</h3>
            </div>
            {onPlanChange && (
              <Button
                ref={editButton}
                variant="outline"
                onClick={() => {
                  setEditing(true);
                  requestAnimationFrame(() =>
                    editor.current
                      ?.querySelector<HTMLElement>('[data-slot="select-trigger"]')
                      ?.focus({ preventScroll: true }),
                  );
                }}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                {text("edit")}
              </Button>
            )}
          </div>
          {!free && (
            <>
              <div className="mushaf-plan-total">
                <span>{text(scoped ? "scope" : "overall")}</span>
                <bdi>{text("total", { read: number(completed), total: number(total) })}</bdi>
              </div>
              <ProgressBar
                value={completed}
                max={total}
                height={6}
                direction={direction}
                aria-label={text(scoped ? "scope" : "overall")}
              />
              {repeating && <p className="mt-2 text-sm text-muted-foreground">{text("repeat")}</p>}
              <p className="text-xs text-muted-foreground">
                {text("completedJuzs", { count: number(stats.completedJuzsCount) })}
              </p>
            </>
          )}
        </section>

        {!free && (
          <section className="mushaf-plan-section" aria-label={text("week")}>
            <h3 className="text-sm font-bold">{text("week")}</h3>
            <p className="text-xs text-muted-foreground">{text("weekHint")}</p>
            <ol className="mushaf-plan-week">
              {dayData.map((day) => (
                <li
                  key={day.key}
                  aria-current={day.key === todayKey ? "date" : undefined}
                  aria-label={
                    day.key > todayKey
                      ? text("futureDay", { day: day.label })
                      : text(day.goal > 0 ? "day" : "noGoalDay", {
                          day: day.label,
                          read: number(day.read),
                          goal: number(day.goal),
                        })
                  }
                >
                  <span className="mushaf-plan-week-count" aria-hidden="true">
                    {day.key > todayKey ? "—" : number(day.read)}
                  </span>
                  <span className="mushaf-plan-week-track" aria-hidden="true">
                    <span
                      style={
                        {
                          "--reading-fill": `${day.key > todayKey ? 0 : (day.read / weekScale) * 100}%`,
                        } as CSSProperties
                      }
                    />
                  </span>
                  <span className="mushaf-plan-week-day" aria-hidden="true">
                    {day.label}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {!free && (onRecordPages || canUndo) && (
          <div className="mushaf-plan-recording">
            {onRecordPages && remainingFinalPages.length > 0 && (
              <Button
                variant="outline"
                onClick={() => {
                  onRecordPages(todayKey, remainingFinalPages, progress.goal);
                  setNotice(text("finished", { pages: remainingFinalPages.map(number).join("–") }));
                  requestAnimationFrame(() => resumeButton.current?.focus({ preventScroll: true }));
                }}
              >
                {text("finish", { pages: remainingFinalPages.map(number).join("–") })}
              </Button>
            )}
            {onRecordPages && (
              <details>
                <summary>{readerOptionsText(language, "addPage")}</summary>
                <form
                  className="space-y-3 pb-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const page = Number(pageInput);
                    if (!Number.isInteger(page) || page < 1 || page > 604 || history[todayKey]?.includes(page)) return;
                    onRecordPages(todayKey, [page], progress.goal);
                    setPageInput("");
                    setNotice(text("recorded", { page: number(page) }));
                  }}
                >
                  <p className="text-sm text-muted-foreground">{readerOptionsText(language, "addPageHint")}</p>
                  <label htmlFor="mushaf-progress-page" className="block text-sm font-bold">
                    {readerOptionsText(language, "pageNumber")}
                  </label>
                  <div className="mushaf-plan-page-entry">
                    <input
                      id="mushaf-progress-page"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={604}
                      required
                      value={pageInput}
                      onChange={(event) => setPageInput(event.target.value)}
                    />
                    <Button type="submit">{readerOptionsText(language, "savePage")}</Button>
                  </div>
                  {pageInput !== "" && history[todayKey]?.includes(Number(pageInput)) && (
                    <p role="status" className="text-sm text-muted-foreground">
                      {readerOptionsText(language, "pageAlreadyRecorded")}
                    </p>
                  )}
                </form>
              </details>
            )}
            {canUndo && (
              <Button
                variant="ghost"
                onClick={() => {
                  onUndo();
                  setNotice(text("undone"));
                  requestAnimationFrame(() => resumeButton.current?.focus({ preventScroll: true }));
                }}
              >
                <Undo size={16} aria-hidden="true" />
                {t(language, "mushaf.undoPages", { pages: lastReadingEvent.pages.map(number).join("–") })}
              </Button>
            )}
          </div>
        )}
        <p role="status" className={notice ? "text-sm text-muted-foreground" : "sr-only"}>
          {notice}
        </p>
      </div>
      <div className="mushaf-plan-footer">
        <Button
          ref={resumeButton}
          className="mushaf-plan-resume"
          onClick={() => {
            if (section?.nextPage !== undefined) onResume?.(section.nextPage);
            onClose();
          }}
        >
          <BookOpen size={18} aria-hidden="true" />
          {text("resume")}
        </Button>
      </div>
    </div>
  );
}
