import React, { useState } from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { CrescentMark } from "../../components/CrescentMark";
import { ChoiceRadioItem } from "../../components/ChoiceRadioItem";
import { Button } from "../../components/ui/button";
import { PreAppLayout } from "../../components/PreAppLayout";
import { t } from "../../i18n";
import { LANGUAGES_LIST } from "../../languageOptions";
import type { AppLanguage } from "../../types";

export function LanguageScreen({
  initialLanguage,
  onContinue,
}: {
  initialLanguage: AppLanguage;
  onContinue: (lang: AppLanguage) => void;
}) {
  const [selected, setSelected] = useState<AppLanguage>(initialLanguage);
  // Keep the overall page direction based on the current selection
  const isArabic = selected === "ar";
  // Onboarding copy follows the language being previewed, not a stored
  // preference — there is no saved language yet at this point in the flow.
  const language = selected;

  return (
    <PreAppLayout
      className="slide-in-from-right"
      contentClassName="pre-app-flow-centered"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="flex flex-col items-center gap-2 px-6 pt-5 pb-4 shrink-0">
        <CrescentMark size={40} />
        <p className="text-subtitle font-semibold text-foreground font-sans" lang={language}>
          {t(language, "common.appName")}
        </p>
        <h1 className="text-lg font-semibold text-foreground font-sans leading-[24px] text-center">
          {t(language, "onboarding.chooseLanguage")}
        </h1>
        <p className="text-xs text-muted-foreground font-sans leading-[16px]">
          {t(language, "onboarding.changeLater")}
        </p>
      </div>

      <RadioGroupPrimitive.Root
        dir={isArabic ? "rtl" : "ltr"}
        value={selected}
        onValueChange={(next) => setSelected(next as AppLanguage)}
        className="flex flex-1 flex-col gap-3 overflow-y-auto px-6 pb-4 min-[900px]:flex-none min-[900px]:overflow-visible"
        aria-label={t(language, "onboarding.availableLanguages")}
      >
        {LANGUAGES_LIST.map((lang) => {
          return (
            <ChoiceRadioItem
              key={lang.code}
              value={lang.code}
              data-testid={`language-option-${lang.code}`}
              className="min-h-11 w-full px-4 py-1"
              dir={lang.code === "ar" ? "rtl" : "ltr"}
              lang={lang.code}
            >
              <div className="flex items-center justify-center gap-3 w-full">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider" aria-hidden="true">
                  {lang.code}
                </span>
                <span className="text-title font-semibold text-foreground">{lang.native}</span>
              </div>
            </ChoiceRadioItem>
          );
        })}
      </RadioGroupPrimitive.Root>

      <div className="shrink-0 px-6 pb-8 min-[900px]:pt-3">
        <Button
          data-testid="confirm-language"
          onClick={() => onContinue(selected)}
          className="w-full py-1 text-title"
        >
          {t(language, "common.continue")}
        </Button>
      </div>
    </PreAppLayout>
  );
}
