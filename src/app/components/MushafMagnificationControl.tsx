import { useId } from "react";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
export function MushafMagnificationControl({
  language,
  value,
  onChange,
  reading = false,
}: {
  language: AppLanguage;
  value: number;
  onChange: (value: number) => void;
  reading?: boolean;
}) {
  const controlId = useId();
  const hintId = useId();
  return (
    <section className="mushaf-size-control flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={controlId} className="text-sm font-semibold">
          {t(language, reading ? "quranZoom.size" : "mushaf.magnification")}
        </label>
        <button
          type="button"
          onClick={() => onChange(100)}
          className="min-h-11 rounded-lg px-3 text-xs focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {t(language, "mushaf.magnificationReset")}
        </button>
      </div>
      <div className="flex items-center gap-3">
        <input
          id={controlId}
          type="range"
          min={100}
          max={200}
          step={25}
          value={value}
          onChange={(event) => onChange(Number(event.currentTarget.value))}
          aria-describedby={hintId}
          aria-valuetext={`${formatNumerals(value, language)}%`}
          className="h-11 min-w-0 flex-1 accent-primary"
        />
        <output htmlFor={controlId} className="text-sm tabular-nums" dir="ltr">
          {formatNumerals(value, language)}%
        </output>
      </div>
      <p id={hintId} className="sr-only">
        {t(language, reading ? "quranZoom.hint" : "mushaf.magnificationHint")}
      </p>
    </section>
  );
}
