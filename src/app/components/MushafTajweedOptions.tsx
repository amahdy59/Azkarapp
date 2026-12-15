import "./mushaf-tajweed.css";
import { forwardRef, useRef, useState } from "react";
import type {
  AppLanguage,
  MushafPageTheme,
  MushafTajweedPreferences,
  TajweedExplanationLanguage,
  TajweedHighlightStyle,
  TajweedRuleGroupId,
} from "../types";
import type { TajweedPageStatus } from "../hooks/useTajweedPages";
import { tajweedPagesText } from "../i18n/tajweedPages";
import { tajweedGuideText, type TajweedGuideCopyKey } from "../i18n/tajweedGuide";
import { tajweedRenderedColor } from "../content/tajweedPagePresentation";
import { resolveExplanationLanguage, TAJWEED_RULE_GUIDE } from "../content/tajweedRuleGuide";
import { DEFAULT_MUSHAF_TAJWEED_PREFERENCES } from "../state";
import { ToggleTrack } from "./SettingsRow";
import { TajweedOccurrenceBar, TajweedSwatch } from "./TajweedOccurrenceBar";
import { handleRadioNavigation } from "./radioNavigation";
import { BookOpen, Check, ChevronDown, RotateCcw } from "./icons";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export type MushafTajweedOptionsProps = {
  language: AppLanguage;
  direction?: "ltr" | "rtl";
  theme?: MushafPageTheme;
  enabled: boolean;
  onSelect: (enabled: boolean) => void;
  preferences?: MushafTajweedPreferences;
  onUpdatePreferences?: (next: MushafTajweedPreferences) => void;
  onOpenGuide?: () => void;
  occurrenceCount?: number;
  occurrenceIndex?: number;
  onStepOccurrence?: (delta: -1 | 1) => void;
  audioTimingAvailable?: boolean;
  status: TajweedPageStatus;
  forcedColors?: boolean;
  onRetry: () => void;
  onRemove: () => Promise<void>;
  words: { key: string; text: string; groups: number[] }[];
};

const HIGHLIGHT_OPTIONS: readonly (readonly [TajweedHighlightStyle, TajweedGuideCopyKey])[] = [
  ["none", "highlightNone"],
  ["letter", "highlightLetter"],
  ["word", "highlightWord"],
  ["ayah", "highlightAyah"],
  ["word-ayah", "highlightWordAyah"],
];

const LANG_OPTIONS: readonly (readonly [TajweedExplanationLanguage, TajweedGuideCopyKey])[] = [
  ["app", "explanationLangApp"],
  ["ar", "explanationLangAr"],
  ["en", "explanationLangEn"],
];

const TajweedSwitch = forwardRef<
  HTMLButtonElement,
  { checked: boolean; title: string; hint: string; testId?: string; onToggle: () => void }
>(({ checked, title, hint, testId, onToggle }, ref) => (
  <button
    ref={ref}
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={title}
    className="mushaf-follow-app mushaf-options-row w-full"
    data-testid={testId}
    onClick={(event) => {
      event.currentTarget.focus({ preventScroll: true });
      onToggle();
    }}
  >
    <span>
      {title}
      <small>{hint}</small>
    </span>
    <ToggleTrack checked={checked} />
  </button>
));
TajweedSwitch.displayName = "TajweedSwitch";

function TajweedRadioGroup<T extends string>({
  legend,
  hint,
  direction,
  value,
  options,
  prefix,
  wrap,
  label,
  onSelect,
}: {
  legend: string;
  hint?: string;
  direction: "ltr" | "rtl";
  value: T;
  options: readonly (readonly [T, TajweedGuideCopyKey])[];
  prefix: string;
  wrap?: boolean;
  label: (k: TajweedGuideCopyKey) => string;
  onSelect: (next: T) => void;
}) {
  return (
    <fieldset className="mushaf-options-field">
      <legend>{legend}</legend>
      <div
        role="radiogroup"
        aria-label={legend}
        dir={direction}
        className={`mushaf-options-segments${wrap ? " flex-wrap" : ""}`}
      >
        {options.map(([opt, key]) => {
          const checked = value === opt;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onKeyDown={handleRadioNavigation}
              onClick={() => onSelect(opt)}
              data-testid={`${prefix}-${opt}`}
            >
              {checked && <Check size={12} aria-hidden="true" />}
              {label(key)}
            </button>
          );
        })}
      </div>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </fieldset>
  );
}

export function MushafTajweedOptions({
  language,
  direction = language === "ar" ? "rtl" : "ltr",
  theme = "midnight",
  enabled,
  onSelect,
  preferences,
  onUpdatePreferences,
  onOpenGuide,
  occurrenceCount = 0,
  occurrenceIndex = 0,
  onStepOccurrence,
  audioTimingAvailable = false,
  status,
  forcedColors,
  onRetry,
  onRemove,
  words,
}: MushafTajweedOptionsProps) {
  const tt = tajweedPagesText(language);
  const tx = (k: TajweedGuideCopyKey) => tajweedGuideText(language, k);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [removal, setRemoval] = useState<"busy" | "removed" | "error" | null>(null);
  const [resetMessage, setResetMessage] = useState(false);
  const [wordKey, setWordKey] = useState("");
  const selected = words.find((word) => word.key === wordKey) ?? words[0];
  const ids = [1, 5, 4, 9, 3, 6, 8, 7];
  const names = selected
    ? [...new Set(selected.groups.map((id) => (ids.includes(id) ? tt.groups[ids.indexOf(id)]! : tt.otherColour)))]
    : [];

  const prefs: MushafTajweedPreferences = preferences ?? { ...DEFAULT_MUSHAF_TAJWEED_PREFERENCES, enabled };
  const updatePrefs = (patch: Partial<MushafTajweedPreferences>) => {
    setResetMessage(false);
    if (onUpdatePreferences) onUpdatePreferences({ ...prefs, ...patch });
    else if (patch.enabled !== undefined) onSelect(patch.enabled);
  };

  const toggleFocusedRule = (groupId: TajweedRuleGroupId) => {
    const has = prefs.focusedRules.includes(groupId);
    updatePrefs({
      focusedRules: has
        ? prefs.focusedRules.filter((id) => id !== groupId)
        : [...prefs.focusedRules, groupId].sort((a, b) => a - b),
    });
  };

  const isAr = resolveExplanationLanguage(prefs.explanationLanguage, language) === "ar";
  const boolSwitches: readonly (readonly [
    "interactive" | "showRuleExplanations" | "followRecitation",
    TajweedGuideCopyKey,
    TajweedGuideCopyKey,
    string,
  ])[] = [
    ["interactive", "interactiveTitle", "interactiveHint", "tajweed-interactive-switch"],
    ["showRuleExplanations", "showExplanationsTitle", "showExplanationsHint", "tajweed-explanations-switch"],
    [
      "followRecitation",
      "followRecitationTitle",
      audioTimingAvailable ? "followRecitationHint" : "followRecitationUnavailable",
      "tajweed-follow-recitation-switch",
    ],
  ];

  return (
    <section className="space-y-4" data-testid="mushaf-tajweed-options">
      <TajweedSwitch
        ref={toggleRef}
        checked={enabled}
        title={tt.title}
        hint={tx("modeHint")}
        onToggle={() => {
          setRemoval(null);
          setResetMessage(false);
          onSelect(!enabled);
        }}
      />

      {(enabled || removal) && (
        <p role="status" className="text-xs text-muted-foreground" data-testid="tajweed-page-status">
          {removal === "removed"
            ? tt.removed
            : removal === "error"
              ? tt.removeError
              : enabled && forcedColors
                ? tt.system
                : tt[status]}
        </p>
      )}

      {enabled && (status === "error" || status === "mismatch") && (
        <Button
          variant="outline"
          onClick={() => {
            toggleRef.current?.focus();
            onRetry();
          }}
        >
          {tt.retry}
        </Button>
      )}

      {onOpenGuide && (
        <button
          type="button"
          onClick={onOpenGuide}
          data-testid="tajweed-open-guide-btn"
          className="mushaf-options-row w-full rounded-xl border border-border bg-muted px-3"
        >
          <BookOpen size={18} aria-hidden="true" />
          <span>
            {tx("openGuide")}
            <small>{tx("guideHint")}</small>
          </span>
        </button>
      )}

      {enabled && (
        <div className="space-y-4 border-t border-border pt-3" data-testid="tajweed-advanced-options">
          <TajweedSwitch
            checked={prefs.interactive}
            title={tx(boolSwitches[0]![1])}
            hint={tx(boolSwitches[0]![2])}
            testId={boolSwitches[0]![3]}
            onToggle={() => updatePrefs({ interactive: !prefs.interactive })}
          />

          <TajweedRadioGroup
            legend={tx("highlightTitle")}
            hint={tx("highlightHint")}
            direction={direction}
            value={prefs.highlightStyle}
            options={HIGHLIGHT_OPTIONS}
            prefix="tajweed-highlight"
            wrap
            label={tx}
            onSelect={(highlightStyle) => updatePrefs({ highlightStyle })}
          />

          <section aria-labelledby="tajweed-focus-heading" className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 id="tajweed-focus-heading" className="text-xs font-semibold text-muted-foreground">
                {tx("focusTitle")}
              </h3>
              {prefs.focusedRules.length > 0 && (
                <button
                  type="button"
                  onClick={() => updatePrefs({ focusedRules: [] })}
                  data-testid="tajweed-focus-clear-options"
                  className="min-h-11 rounded-lg px-2 text-xs font-semibold text-primary underline"
                >
                  {tx("focusClear")}
                </button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{tx("focusHint")}</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="tajweed-focus-heading">
              {TAJWEED_RULE_GUIDE.map((entry) => {
                const active = prefs.focusedRules.includes(entry.groupId);
                return (
                  <button
                    key={entry.groupId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFocusedRule(entry.groupId)}
                    data-testid={`tajweed-focus-chip-${entry.groupId}`}
                    className="mushaf-tajweed-chip"
                    data-active={active ? "true" : undefined}
                  >
                    <TajweedSwatch
                      symbol={isAr ? entry.symbolAr : entry.symbolEn}
                      color={tajweedRenderedColor(entry.groupId, theme)}
                    />
                    <span>{isAr ? entry.nameAr : entry.nameEn}</span>
                  </button>
                );
              })}
            </div>

            {prefs.focusedRules.length > 0 && onStepOccurrence && (
              <TajweedOccurrenceBar
                language={language}
                direction={direction}
                occurrenceCount={occurrenceCount}
                occurrenceIndex={occurrenceIndex}
                onStepOccurrence={onStepOccurrence}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted p-2"
                barTestId="tajweed-options-occurrence-nav"
                prevTestId="tajweed-options-occurrence-prev"
                nextTestId="tajweed-options-occurrence-next"
              />
            )}
          </section>

          {boolSwitches.slice(1).map(([field, titleKey, hintKey, testId]) => (
            <TajweedSwitch
              key={field}
              checked={prefs[field]}
              title={tx(titleKey)}
              hint={tx(hintKey)}
              testId={testId}
              onToggle={() => updatePrefs({ [field]: !prefs[field] })}
            />
          ))}

          <TajweedRadioGroup
            legend={tx("explanationLangTitle")}
            direction={direction}
            value={prefs.explanationLanguage}
            options={LANG_OPTIONS}
            prefix="tajweed-lang"
            label={tx}
            onSelect={(explanationLanguage) => updatePrefs({ explanationLanguage })}
          />

          <Button
            variant="outline"
            className="min-h-11 w-full whitespace-normal"
            data-testid="tajweed-reset-btn"
            onClick={() => {
              onUpdatePreferences?.({ ...DEFAULT_MUSHAF_TAJWEED_PREFERENCES, enabled: true, focusedRules: [] });
              setResetMessage(true);
            }}
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>{tx("resetButton")}</span>
          </Button>
          {resetMessage && (
            <p role="status" className="text-xs text-muted-foreground" data-testid="tajweed-reset-status">
              {tx("resetDone")}
            </p>
          )}
        </div>
      )}

      <details className="mushaf-advanced-display text-xs">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
          <span>{tt.details}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <div className="space-y-3 pt-2">
          <p className="text-muted-foreground">{tt.hint}</p>
          <p>{tt.credit}</p>
          <p>{tt.presentation}</p>
          <p>{tt.standard}</p>
          {selected && (
            <div className="space-y-2">
              <p id="tajweed-source-word-label" className="font-semibold">
                {tt.inspect}
              </p>
              <Select value={selected.key} onValueChange={setWordKey}>
                <SelectTrigger aria-labelledby="tajweed-source-word-label">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {words.map((word) => (
                    <SelectItem value={word.key} key={word.key}>
                      <span lang="ar" dir="rtl">
                        {word.text}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p data-testid="tajweed-source-word-groups">
                {tt.wordGroups} {names.length ? names.join(" · ") : tt.noColour}
              </p>
            </div>
          )}
          <ul className="list-inside list-disc space-y-1">
            {tt.groups.map((group) => (
              <li key={group}>{group}</li>
            ))}
          </ul>
          <p>
            <a
              className="rounded-sm underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              href="https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/"
              target="_blank"
              rel="noreferrer"
            >
              {tt.source}
            </a>
            {" · "}
            <a
              className="rounded-sm underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              href="https://api-docs.quran.foundation/legal/developer-terms/"
              target="_blank"
              rel="noreferrer"
            >
              {tt.terms}
            </a>
          </p>
        </div>
        <Button
          variant="outline"
          className="mt-3 min-h-11 w-full whitespace-normal"
          disabled={removal === "busy"}
          onClick={async () => {
            onSelect(false);
            setRemoval("busy");
            try {
              await onRemove();
              setRemoval("removed");
            } catch {
              setRemoval("error");
            }
          }}
        >
          {tt.remove}
        </Button>
      </details>
    </section>
  );
}
