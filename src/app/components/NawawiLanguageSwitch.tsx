import { useId } from "react";
import type { AppLanguage } from "../types";
import { Check, Translate } from "./icons";
import { nawawiT } from "../i18n/nawawi";
export function NawawiLanguageSwitch({
  language,
  value,
  onChange,
}: {
  language: AppLanguage;
  value: AppLanguage;
  onChange: (value: AppLanguage) => void;
}) {
  const name = useId();
  return (
    <fieldset className="nawawi-language-switch">
      <legend className="sr-only">{nawawiT(language, "mode")}</legend>
      <Translate aria-hidden="true" />
      {(["ar", "en"] as const).map((lang) => (
        <label key={lang}>
          <input type="radio" name={name} value={lang} checked={value === lang} onChange={() => onChange(lang)} />
          <span>
            <Check aria-hidden="true" />
            <bdi lang={lang}>{nawawiT(lang, lang)}</bdi>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
