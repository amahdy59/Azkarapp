import * as RadioGroup from "@radix-ui/react-radio-group";
import { ChoiceRadioItem } from "./ChoiceRadioItem";
import type { AppLanguage, MasbahaAppearance } from "../types";
import { t } from "../i18n";
import "./masbaha-look-choices.css";

/** One design selector in global Appearance and the counter's draft settings. */
export function MasbahaAppearanceChoices({
  value,
  onChange,
  language,
  direction,
}: {
  value: MasbahaAppearance;
  onChange: (value: MasbahaAppearance) => void;
  language: AppLanguage;
  direction: "rtl" | "ltr";
}) {
  return (
    <div className="space-y-3">
      <RadioGroup.Root
        value={value}
        onValueChange={(next) => onChange(next as MasbahaAppearance)}
        dir={direction}
        aria-label={t(language, "counter.appearance")}
        className="masbaha-appearance-choices"
      >
        {(["landscape", "minimal", "beads"] as const).map((look) => (
          <ChoiceRadioItem value={look} key={look} className="masbaha-appearance-choice">
            <svg className="masbaha-style-preview" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
              <circle
                cx="32"
                cy="29"
                r={look === "beads" ? 18 : 22}
                fill="var(--card)"
                stroke="currentColor"
                strokeWidth="2"
              />
              {look === "beads" &&
                Array.from({ length: 16 }, (_, i) => (
                  <circle
                    key={i}
                    cx={32 + Math.cos((i * Math.PI) / 8) * 24}
                    cy={29 + Math.sin((i * Math.PI) / 8) * 24}
                    r="2"
                    fill="currentColor"
                  />
                ))}
              {look === "landscape" && (
                <path d="M5 58Q18 46 31 54T59 52" fill="none" stroke="currentColor" strokeWidth="2" />
              )}
            </svg>
            <span>{t(language, `counter.appearance_${look}`)}</span>
          </ChoiceRadioItem>
        ))}
      </RadioGroup.Root>
      <p className="text-xs leading-relaxed text-muted-foreground">{t(language, "counter.appearanceHint")}</p>
    </div>
  );
}
