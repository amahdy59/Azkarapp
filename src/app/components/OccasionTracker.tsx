import { Repeat, ClockRewind } from "./icons";
import { useId, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { AppLanguage, Zikr } from "../types";
import { finishOccasion, undoOccasion, type OccasionCategory, type OccasionState } from "../occasions";
import { occasionText } from "../i18n/occasions";
import { formatNumerals } from "../formatting";
import { getProgressDayKey } from "../progress";
import { getLocalizedZikrBenefit } from "../content/localizedZikr";
import { ResponsiveSheet, SheetHeader } from "./ResponsiveSheet";
import { Button } from "./ui/button";
import { t } from "../i18n";
import { QuranVerseText } from "./QuranVerseText";
import { isQuranPassage, QURAN_TEXT_STYLE } from "../quranTypography";

/** The app owns the durable snapshot; this view owns only disclosure and selection drafts. */
export function OccasionTracker({
  state,
  onChange,
  category,
  items,
  language,
}: {
  state: OccasionState;
  onChange: Dispatch<SetStateAction<OccasionState>>;
  category: OccasionCategory;
  items: readonly Zikr[];
  language: AppLanguage;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const summaryId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const text = (key: Parameters<typeof occasionText>[1]) => occasionText(language, key);
  const available = items.filter((item) => !item.isCollectionIntroduction);
  const active = state.active[category];
  const targets = useMemo(() => Object.fromEntries(items.map((item) => [item.id, item.repetitionCount])), [items]);
  const events = useMemo(
    () => Object.values(state.events).filter((event) => event.category === category && !event.undone),
    [state.events, category],
  );
  const today = getProgressDayKey();
  const todayEvents = events.filter((event) => event.dayKey === today);
  const canFinish =
    !!active &&
    active.selected.every((id) => (targets[id] ?? 0) > 0 && (active.counts[id] ?? 0) >= (targets[id] ?? Infinity));
  const start = () => {
    const id = crypto.randomUUID();
    onChange((previous) =>
      previous.active[category] || !selected.length
        ? previous
        : {
            ...previous,
            active: { ...previous.active, [category]: { id, category, selected, counts: {} } },
          },
    );
    setMessage("");
  };
  return (
    <div data-prevent-count="true" className="relative inline-flex shrink-0" data-testid="occasion-tracker">
      <Button
        ref={trigger}
        variant="ghost"
        className="relative size-[44px] min-h-[44px] shrink-0 rounded-full p-0 text-foreground hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
        aria-label={text("title")}
        title={text("title")}
        aria-expanded={open}
        aria-describedby={summaryId}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Repeat size={20} className="size-[20px]" aria-hidden="true" />
        {active && (
          <span
            className="absolute end-1 top-1 size-2 rounded-full bg-primary ring-2 ring-background"
            aria-hidden="true"
          />
        )}
      </Button>
      <span id={summaryId} className="sr-only">
        {text("today")}: {formatNumerals(todayEvents.length, language)}
        {active ? ` · ${text("active")}` : ""}
      </span>
      <ResponsiveSheet
        open={open}
        onClose={() => setOpen(false)}
        title={text("title")}
        language={language}
        direction={language === "ar" ? "rtl" : "ltr"}
        testId="occasion-sheet"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          trigger.current?.focus();
        }}
      >
        <SheetHeader title={text("title")} language={language} onClose={() => setOpen(false)} />
        <div className="min-h-0 overflow-y-auto p-4 space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 p-4">
            <span
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
              aria-hidden="true"
            >
              <Repeat size={22} />
            </span>
            <div className="min-w-0">
              <p className="font-bold">{active ? text("active") : text("select")}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {text("today")}:{" "}
                <strong className="text-foreground">{formatNumerals(todayEvents.length, language)}</strong>
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{text("choose")}</p>
          <p className="text-sm text-muted-foreground">{text("acrossDay")}</p>
          {!active ? (
            <>
              <fieldset className="space-y-2">
                <legend className="font-bold">{text("select")}</legend>
                {available.map((item) => (
                  <label
                    key={item.id}
                    className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-3 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/10 focus-within:ring-2 focus-within:ring-ring"
                  >
                    <input
                      type="checkbox"
                      className="mt-1 size-5 shrink-0 accent-primary"
                      checked={selected.includes(item.id)}
                      onChange={(event) =>
                        setSelected((before) =>
                          event.target.checked ? [...before, item.id] : before.filter((id) => id !== item.id),
                        )
                      }
                    />
                    <span className="min-w-0 text-sm leading-relaxed">
                      {getLocalizedZikrBenefit(item, language) ||
                        (language === "ar" ? item.arabicText : item.translation)}
                    </span>
                  </label>
                ))}
              </fieldset>
              <Button disabled={!selected.length} onClick={start}>
                {text("start")}
              </Button>
            </>
          ) : (
            <>
              <h3 className="font-bold">{text("active")}</h3>
              {active.selected.map((id) => {
                const item = available.find((entry) => entry.id === id);
                if (!item) return null;
                const count = active.counts[id] ?? 0;
                return (
                  <article
                    key={`${active.id}:${id}`}
                    className="space-y-3 rounded-2xl border border-border bg-card p-4"
                  >
                    <p className="text-sm text-muted-foreground">{getLocalizedZikrBenefit(item, language)}</p>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="zikr-text text-xl leading-loose"
                      style={isQuranPassage(item) ? QURAN_TEXT_STYLE : undefined}
                    >
                      {isQuranPassage(item) ? (
                        <QuranVerseText text={item.arabicText} language={language} canonicalKey={item.canonicalKey} />
                      ) : (
                        item.arabicText
                      )}
                    </p>
                    {language === "en" && (
                      <p dir="ltr" className="text-sm leading-relaxed">
                        {item.translation}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {language === "ar" ? (item.sourceReferenceArabic ?? item.sourceReference) : item.sourceReference}
                    </p>
                    <Button
                      className="h-auto min-h-11 whitespace-normal"
                      disabled={count >= item.repetitionCount}
                      aria-label={`${text("count")} ${formatNumerals(count, language)} / ${formatNumerals(item.repetitionCount, language)}`}
                      onClick={() =>
                        onChange((previous) => {
                          const current = previous.active[category];
                          if (!current || current.id !== active.id) return previous;
                          return {
                            ...previous,
                            active: {
                              ...previous.active,
                              [category]: {
                                ...current,
                                counts: {
                                  ...current.counts,
                                  [id]: Math.min(item.repetitionCount, (current.counts[id] ?? 0) + 1),
                                },
                              },
                            },
                          };
                        })
                      }
                    >
                      {text("count")} {formatNumerals(count, language)} /{" "}
                      {formatNumerals(item.repetitionCount, language)}
                    </Button>
                  </article>
                );
              })}
              <Button
                disabled={!canFinish}
                onClick={() => {
                  onChange((previous) => finishOccasion(previous, category, targets));
                  setMessage(text("done"));
                }}
              >
                {text("finish")}
              </Button>
              <p className="text-sm text-muted-foreground">{text("resetHint")}</p>
              {confirmReset ? (
                <div className="space-y-2">
                  <p>{text("confirmReset")}</p>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      onChange((previous) => {
                        const next = { ...previous.active };
                        delete next[category];
                        return { ...previous, active: next };
                      });
                      setConfirmReset(false);
                    }}
                  >
                    {t(language, "common.reset")}
                  </Button>
                  <Button variant="outline" onClick={() => setConfirmReset(false)}>
                    {t(language, "common.cancel")}
                  </Button>
                </div>
              ) : (
                <Button variant="outline" onClick={() => setConfirmReset(true)}>
                  {text("reset")}
                </Button>
              )}
            </>
          )}
          <div role="status" aria-live="polite" className={message ? "rounded-xl bg-muted p-3" : "sr-only"}>
            {message}
          </div>
          <h3 className="flex items-center gap-2 border-t border-border pt-4 font-bold">
            <ClockRewind size={18} aria-hidden="true" />
            {text("history")}
          </h3>
          {!events.length && (
            <p className="rounded-xl bg-muted/40 p-3 text-sm text-muted-foreground">{text("empty")}</p>
          )}
          <p className="text-sm text-muted-foreground">{text("undoHint")}</p>
          {events
            .slice()
            .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
            .slice(0, 20)
            .map((event) => (
              <div
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3"
              >
                <span>
                  {new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(
                    new Date(event.completedAt),
                  )}{" "}
                  · {text("scope")}: {formatNumerals(event.selected.length, language)}
                </span>
                <Button
                  variant="outline"
                  onClick={() => {
                    onChange((previous) => undoOccasion(previous, event.id));
                    setMessage(text("cancelled"));
                  }}
                >
                  {text("undo")}
                </Button>
              </div>
            ))}
        </div>
      </ResponsiveSheet>
    </div>
  );
}
