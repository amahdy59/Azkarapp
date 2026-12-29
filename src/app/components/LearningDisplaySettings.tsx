import { type ReactNode } from "react";
import { SelectField } from "./SelectField";
import { ChevronDown } from "./icons";
import { formatNumerals } from "../formatting";
import { learningT } from "../i18n/learning";
import type { LearningLineSpacing, LearningReaderPreferences, LearningReaderTheme } from "../learning/learningState";
import type { AppLanguage, TextSizeOption } from "../types";

export function BookSetting({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="learn-reader-setting">
      <legend>{title}</legend>
      {children}
    </fieldset>
  );
}

export function LearningDisplaySettings({
  language,
  direction,
  prefs,
  onUpdatePrefs,
  textSize,
  onTextSizeChange,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  prefs: LearningReaderPreferences;
  onUpdatePrefs: (patch: Partial<LearningReaderPreferences>) => void;
  textSize?: TextSizeOption;
  onTextSizeChange?: (size: TextSizeOption) => void;
}) {
  const sizeLabel = learningT(language, onTextSizeChange ? "readerTextSize" : "textSize");
  return (
    <>
      {" "}
      <BookSetting title={sizeLabel}>
        <SelectField
          hideLabel
          label={sizeLabel}
          direction={direction}
          value={String(prefs.readerTextStep)}
          onChange={(value) => onUpdatePrefs({ readerTextStep: Number(value) })}
          options={Array.from({ length: 7 }, (_, step) => ({
            value: String(step),
            label: step
              ? formatNumerals(90 + step * 10, language) + (language === "ar" ? "\u066A" : "%")
              : learningT(language, "readerSizeFollowApp"),
          }))}
        />
        {prefs.readerTextStep === 0 && onTextSizeChange && (
          <details className="learn-app-text-setting">
            <summary className="learn-options-summary">
              <span>{learningT(language, "textSize")}</span>
              <ChevronDown className="learn-disclosure-chevron" aria-hidden="true" />
            </summary>
            <div className="flex flex-wrap gap-2">
              {(["small", "medium", "large"] as const).map((size) => (
                <label key={size} className="learn-radio">
                  <input
                    type="radio"
                    name="learn-text-size"
                    checked={textSize === size}
                    onChange={() => onTextSizeChange(size)}
                  />
                  {learningT(language, size)}
                </label>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{learningT(language, "sizeHelp")}</p>
          </details>
        )}
      </BookSetting>
      <BookSetting title={learningT(language, "lineSpacing")}>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["compact", "spacingCompact"],
              ["comfortable", "spacingComfortable"],
              ["relaxed", "spacingRelaxed"],
            ] as const
          ).map(([value, key]) => (
            <label key={value} className="learn-radio">
              <input
                type="radio"
                name="learn-line-spacing"
                checked={prefs.lineSpacing === value}
                onChange={() => onUpdatePrefs({ lineSpacing: value as LearningLineSpacing })}
              />
              {learningT(language, key)}
            </label>
          ))}
        </div>
      </BookSetting>
      <BookSetting title={learningT(language, "readingTheme")}>
        <div className="learn-reader-themes">
          {(
            [
              ["app", "themeFollowApp"],
              ["light", "themeLight"],
              ["paper", "themePaper"],
              ["dark", "themeDark"],
              ["navy", "themeNavy"],
            ] as const
          ).map(([value, key]) => (
            <label key={value} className={`learn-radio${value === "app" ? " learn-radio-full" : ""}`}>
              <input
                type="radio"
                name="learn-reader-theme"
                aria-label={learningT(language, key)}
                checked={prefs.readerTheme === value}
                onChange={() => onUpdatePrefs({ readerTheme: value as LearningReaderTheme })}
              />
              <span className="learn-theme-swatch" data-swatch={value} aria-hidden="true" />
              <span className="learn-radio-label">{learningT(language, key)}</span>
            </label>
          ))}
        </div>
      </BookSetting>
    </>
  );
}
