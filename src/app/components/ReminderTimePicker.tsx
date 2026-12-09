import { useId, useRef, useState } from "react";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
import { Clock } from "./icons";
import { ResponsiveSheet, SheetHeader } from "./ResponsiveSheet";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

/** Keeps the saved HH:mm value while presenting a localized, themed clock editor. */
export function ReminderTimePicker({
  language,
  label,
  value,
  disabled,
  onChange,
}: {
  language: AppLanguage;
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [hour = 0, minute = 0] = draft.split(":").map(Number);
  const direction = language === "ar" ? "rtl" : "ltr";
  const display = (time: string) => {
    const [hours = 0, minutes = 0] = time.split(":").map(Number);
    return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(2000, 0, 1, hours, minutes));
  };
  const update = (hours: number, minutes: number) =>
    setDraft(`${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`);
  return (
    <div className="min-w-0">
      <span id={`${id}-label`} className="mb-1 block text-label font-semibold">
        {t(language, "notifications.timeLabel")}
      </span>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-label={`${label} · ${t(language, "notifications.timeLabel")} · ${display(value)}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setDraft(value);
          setOpen(true);
        }}
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-border-control bg-background px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50"
      >
        <span dir="auto">{display(value)}</span>
        <Clock size={20} aria-hidden="true" className="shrink-0 text-primary" />
      </button>
      <ResponsiveSheet
        open={open}
        onClose={() => setOpen(false)}
        title={`${label} · ${t(language, "notifications.timeLabel")}`}
        language={language}
        direction={direction}
        protectedSurface
        focusOnOpen
        testId="reminder-time-picker"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <SheetHeader
          title={label}
          subtitle={t(language, "notifications.timeLabel")}
          language={language}
          onClose={() => setOpen(false)}
        />
        <div className="min-h-0 space-y-5 overflow-y-auto p-5" data-vaul-no-drag>
          <p
            className="rounded-2xl bg-primary/10 px-4 py-5 text-center text-title font-bold text-primary"
            aria-live="polite"
          >
            {display(draft)}
          </p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,6rem),1fr))] gap-3">
            {(["hour", "minute", "period"] as const).map((part) => {
              const selected =
                part === "hour"
                  ? String(hour % 12 || 12)
                  : part === "minute"
                    ? String(minute)
                    : hour >= 12
                      ? "pm"
                      : "am";
              const options =
                part === "hour"
                  ? Array.from({ length: 12 }, (_, index) => String(index + 1))
                  : part === "minute"
                    ? Array.from({ length: 60 }, (_, index) => String(index))
                    : ["am", "pm"];
              return (
                <div key={part} className="min-w-0">
                  <span id={`${id}-${part}`} className="mb-2 block text-label font-semibold">
                    {t(
                      language,
                      `notifications.time${part === "hour" ? "Hour" : part === "minute" ? "Minute" : "Period"}`,
                    )}
                  </span>
                  <Select
                    value={selected}
                    dir={direction}
                    onValueChange={(next) => {
                      if (part === "hour") update((Number(next) % 12) + (hour >= 12 ? 12 : 0), minute);
                      else if (part === "minute") update(hour, Number(next));
                      else update((hour % 12) + (next === "pm" ? 12 : 0), minute);
                    }}
                  >
                    <SelectTrigger aria-labelledby={`${id}-${part}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((option) => (
                        <SelectItem key={option} value={option}>
                          {part === "period"
                            ? t(language, option === "am" ? "notifications.timeAM" : "notifications.timePM")
                            : formatNumerals(part === "minute" ? option.padStart(2, "0") : option, language)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              className="flex-1"
              onClick={() => {
                onChange(draft);
                setOpen(false);
              }}
            >
              {t(language, "notifications.timeConfirm")}
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
              {t(language, "common.cancel")}
            </Button>
          </div>
        </div>
      </ResponsiveSheet>
    </div>
  );
}
