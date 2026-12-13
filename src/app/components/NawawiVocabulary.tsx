import type { ReactNode } from "react";
import { nawawiT } from "../i18n/nawawi";
import type { AppLanguage } from "../types";

type WordMeaning = { term: string; definition: string };
export function NawawiVocabulary({
  rows,
  controls,
  language,
  mode = "both",
}: {
  controls?: ReactNode;
  mode?: "ar" | "en" | "both";
  rows: Record<AppLanguage, WordMeaning[]>;
  language: AppLanguage;
}) {
  const languages: AppLanguage[] = mode !== "both" ? [mode] : language === "ar" ? ["ar", "en"] : ["en", "ar"];
  return (
    <div className="nawawi-lexicon">
      {languages.map((lang) => (
        <section key={lang} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
          {controls}
          <h3>{nawawiT(lang, lang === "ar" ? "arabicVocabulary" : "englishVocabulary")}</h3>
          {rows[lang].length ? (
            <dl>
              {rows[lang].map(({ term, definition }) => (
                <div className="nawawi-term" key={term}>
                  <dt>{term}</dt>
                  <dd>{definition}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>{nawawiT(lang, "plainVocabulary")}</p>
          )}
        </section>
      ))}
    </div>
  );
}
