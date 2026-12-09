import { useId } from "react";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import "./audio-reading-preferences.css";

export type AudioWordEmphasis = "subtle" | "high";
export const DEFAULT_AUDIO_WORD_EMPHASIS: AudioWordEmphasis = "high";

/** Non-devotional samples demonstrate the actual cue paint without playing audio. */
export function AudioWordEmphasisControl({
  language,
  value,
  onChange,
}: {
  language: AppLanguage;
  value: AudioWordEmphasis;
  onChange: (value: AudioWordEmphasis) => void;
}) {
  const id = useId();
  return (
    <fieldset className="audio-word-emphasis" aria-describedby={`${id}-hint`}>
      <legend className="text-sm font-semibold">{t(language, "audioPlayer.wordEmphasis")}</legend>
      <p id={`${id}-hint`} className="audio-reading-hint">
        {t(language, "audioPlayer.wordEmphasisHint")}
      </p>
      <div className="audio-word-emphasis-choices">
        {(["high", "subtle"] as const).map((mode) => (
          <label key={mode} className="audio-word-emphasis-choice" data-selected={value === mode}>
            <span className="audio-word-emphasis-choice-heading">
              <input
                type="radio"
                name={`${id}-emphasis`}
                value={mode}
                checked={value === mode}
                aria-labelledby={`${id}-${mode}-label`}
                aria-describedby={`${id}-${mode}-description`}
                onChange={() => onChange(mode)}
              />
              <span id={`${id}-${mode}-label`} className="font-semibold">
                {t(language, mode === "high" ? "audioPlayer.highVisibility" : "audioPlayer.subtleHighlight")}
              </span>
              {mode === "high" && <span className="audio-word-default">{t(language, "audioPlayer.defaultStyle")}</span>}
            </span>
            <span id={`${id}-${mode}-description`} className="audio-reading-hint">
              {t(language, mode === "high" ? "audioPlayer.highVisibilityHint" : "audioPlayer.subtleHighlightHint")}
            </span>
            <span
              className="audio-word-preview"
              data-word-emphasis={mode}
              aria-hidden="true"
              dir={language === "ar" ? "rtl" : "ltr"}
            >
              {t(language, "audioPlayer.previewBefore")}{" "}
              <span data-word-preview-active="">{t(language, "audioPlayer.previewWord")}</span>{" "}
              {t(language, "audioPlayer.previewAfter")}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
