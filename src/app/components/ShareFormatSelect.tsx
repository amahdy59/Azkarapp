import { useId } from "react";
import type { AppLanguage } from "../types";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import { SHARE_DIMENSIONS, type ShareAppearance, type ShareDesign, type ShareFormat } from "../share/shareLayout";
import { SHARE_PALETTES } from "../share/shareCardLayout";
import { Check, ChevronDown } from "./icons";
import { FIELD_LABEL_CLASS } from "./FormField";
import { SharingChoiceLabel, SHARING_SELECTED_CLASS } from "./SharingChoiceLabel";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export const SHARE_FORMATS = ["story", "square", "portrait", "tall"] as const;

function PlatformTags({ format, language }: { format: ShareFormat; language: AppLanguage }) {
  return (
    <span data-testid="share-format-platforms" className="mt-1 flex flex-wrap gap-1">
      {([1, 2] as const).map((index) => (
        <span
          key={index}
          className="rounded-full border border-border bg-muted/50 px-2 py-0.5 text-xs font-medium leading-relaxed text-muted-foreground"
        >
          {t(language, `shareStudio.${format}Platform${index}`)}
        </span>
      ))}
    </span>
  );
}

/** One size vocabulary and destination guidance across every generated-image studio. */
export function ShareFormatSelect({
  value,
  onChange,
  language,
  disabled,
  compatibleFormats,
}: {
  value: ShareFormat;
  onChange: (value: ShareFormat) => void;
  language: AppLanguage;
  disabled?: boolean;
  compatibleFormats?: readonly ShareFormat[] | null;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const unavailable = compatibleFormats != null && compatibleFormats.length < SHARE_FORMATS.length;
  const dimensions = (format: ShareFormat) => (
    <bdi dir="ltr">
      {formatNumerals(`${SHARE_DIMENSIONS[format].width} × ${SHARE_DIMENSIONS[format].height}`, language)}
    </bdi>
  );
  return (
    <div className="min-w-0 space-y-2" data-testid="share-format-select">
      <label className={FIELD_LABEL_CLASS} id={`${id}-label`} htmlFor={id}>
        {t(language, "shareStudio.format")}
      </label>
      <Select
        value={value}
        onValueChange={(next) => onChange(next as ShareFormat)}
        disabled={disabled}
        dir={language === "ar" ? "rtl" : "ltr"}
      >
        <SelectTrigger
          className="sharing-select-trigger"
          aria-haspopup="listbox"
          id={id}
          aria-labelledby={`${id}-label`}
          aria-describedby={hintId}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="z-[110]">
          {SHARE_FORMATS.map((format) => (
            <SelectItem
              key={format}
              value={format}
              textValue={t(language, `shareStudio.${format}`)}
              aria-label={t(language, `shareStudio.${format}`)}
              disabled={compatibleFormats != null && !compatibleFormats.includes(format)}
              description={
                <span className="mt-1 block text-xs text-muted-foreground">
                  {dimensions(format)}
                  <PlatformTags format={format} language={language} />
                </span>
              }
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-6 shrink-0 rounded border border-current"
                  style={{ aspectRatio: `${SHARE_DIMENSIONS[format].width} / ${SHARE_DIMENSIONS[format].height}` }}
                />
                <span dir="auto">{t(language, `shareStudio.${format}`)}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <PlatformTags format={value} language={language} />
      <details className="sharing-size-guide">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm text-muted-foreground">
          {t(language, "shareStudio.sizeGuide")}
          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
        </summary>
        <div className="text-xs text-muted-foreground">{dimensions(value)}</div>
        <p id={hintId} className={`text-sm ${unavailable ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
          {t(language, unavailable ? "shareStudio.compatibilityHint" : "shareStudio.sizeHint")}
        </p>
      </details>
    </div>
  );
}

const QUICK_FORMATS: readonly ShareFormat[] = ["portrait", "story", "square"];
const FORMAT_SHORT_KEYS: Record<ShareFormat, string> = {
  portrait: "shareStudio.formatPortraitShort",
  story: "shareStudio.formatStoryShort",
  square: "shareStudio.formatSquareShort",
  tall: "shareStudio.formatTallShort",
};

/** Compact inline format bar for Quick Share; retains clear border and checkmark state cues. */
export function ShareFormatBar({
  value,
  onChange,
  language,
  disabled,
  compatibleFormats,
  recommended,
}: {
  value: ShareFormat;
  onChange: (value: ShareFormat) => void;
  language: AppLanguage;
  disabled?: boolean;
  compatibleFormats?: readonly ShareFormat[] | null;
  recommended?: ShareFormat;
}) {
  const showTall =
    value === "tall" ||
    recommended === "tall" ||
    (compatibleFormats != null && compatibleFormats.includes("tall") && !compatibleFormats.includes("story"));
  const formats = showTall ? ([...QUICK_FORMATS, "tall"] as const) : QUICK_FORMATS;
  return (
    <div
      role="group"
      aria-label={t(language, "shareStudio.format")}
      data-testid="share-format-bar"
      className="grid grid-flow-col auto-cols-fr gap-1.5 rounded-xl border border-border bg-muted/40 p-1"
    >
      {formats.map((format) => {
        const selected = value === format;
        const incompatible = compatibleFormats != null && !compatibleFormats.includes(format);
        return (
          <button
            key={format}
            type="button"
            disabled={disabled || incompatible}
            aria-pressed={selected}
            aria-label={t(language, `shareStudio.${format}`)}
            onClick={() => onChange(format)}
            className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-45 ${
              selected
                ? "border-primary bg-card font-bold text-foreground shadow-sm"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {selected && <Check aria-hidden="true" className="size-4 shrink-0 text-primary" />}
            <span className="min-w-0 break-words">{t(language, FORMAT_SHORT_KEYS[format])}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Shared three-palette selector (Ivory, Emerald, Midnight) across Customize screens. */
export function ShareAppearancePicker({
  value,
  onChange,
  language,
  disabled,
}: {
  value: ShareAppearance;
  onChange: (value: ShareAppearance) => void;
  language: AppLanguage;
  disabled?: boolean;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{t(language, "shareStoryPack.themeLabel")}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2">
        {(["ivory", "emerald", "midnight"] as const).map((item) => (
          <Button
            key={item}
            variant="outline"
            aria-label={t(language, `shareStudio.${item}`)}
            aria-pressed={value === item}
            disabled={disabled}
            onClick={() => onChange(item)}
            className={`relative min-h-11 h-auto w-full whitespace-normal pt-3 pb-2 ${value === item ? SHARING_SELECTED_CLASS : ""}`}
            style={{ paddingInline: 4 }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-2 top-1 h-1 rounded-full"
              style={{ backgroundColor: SHARE_PALETTES[item].accent }}
            />
            <SharingChoiceLabel selected={value === item}>
              <span className="font-bold">{t(language, `shareStudio.${item}Name`)}</span>
            </SharingChoiceLabel>
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

/** Composition is independent of palette; native controls preserve keyboard and text reflow. */
export function ShareDesignPicker({
  value,
  onChange,
  language,
  disabled,
}: {
  value: ShareDesign;
  onChange: (value: ShareDesign) => void;
  language: AppLanguage;
  disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled} data-testid="sharing-frame-style">
      <legend className="mb-2 text-sm font-semibold">{t(language, "shareStudio.cardDesign")}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.25rem),1fr))] gap-2">
        {(["classic", "editorial", "signature"] as const).map((design) => (
          <Button
            key={design}
            variant="outline"
            aria-pressed={value === design}
            onClick={() => onChange(design)}
            className={`min-h-11 h-auto whitespace-normal px-2.5 py-2 ${value === design ? SHARING_SELECTED_CLASS : ""}`}
          >
            <SharingChoiceLabel selected={value === design}>
              {t(language, `shareStudio.${design}Design`)}
            </SharingChoiceLabel>
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

/** Shared multi-image export format choice (single ZIP vs individual files). */
export function ShareMultiSaveMode({
  value,
  onChange,
  language,
  disabled,
  name,
}: {
  value: "zip" | "individual";
  onChange: (value: "zip" | "individual") => void;
  language: AppLanguage;
  disabled?: boolean;
  name: string;
}) {
  return (
    <fieldset className="space-y-2" disabled={disabled}>
      <legend className="text-sm font-semibold">{t(language, "shareStudio.multiSaveMode")}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-2">
        {(["zip", "individual"] as const).map((option) => (
          <label key={option} className="sharing-choice text-sm">
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            <span>{t(language, option === "zip" ? "shareStudio.saveAsZip" : "shareStudio.saveIndividualImages")}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
