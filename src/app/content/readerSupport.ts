import type { AppLanguage, Zikr } from "../types";
import { getLocalizedZikrBenefit } from "./localizedZikr";
import englishDefinitions from "./readerWordDefinitions.en.json";

const ENGLISH_DEFINITIONS: Record<string, { arabicDefinition: string; word: string; definition: string }> =
  englishDefinitions;

export interface ReaderWordDefinition {
  id: string;
  word: string;
  explanationArabic: string;
  wordEnglish?: string;
  explanationEnglish?: string;
}

/** Separate explicitly authored glossary bullets without interpreting prose. */
export function splitReaderBenefit(text: string) {
  const support: string[] = [];
  const meanings: { id: string; word: string; explanationArabic: string }[] = [];
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    const pair = /^\s*•\s*([^:]+):\s*(.+?)\s*$/u.exec(line);
    const word = pair?.[1]?.trim();
    const explanation = pair?.[2]?.trim();
    if (word && explanation) {
      meanings.push({ id: `benefit-word-${index}`, word, explanationArabic: explanation });
    } else {
      support.push(line);
    }
  }
  return { benefit: support.join("\n").trim(), meanings };
}

export function getReaderSupport(zikr: Zikr, language: AppLanguage) {
  const arabic = splitReaderBenefit(getLocalizedZikrBenefit(zikr, "ar"));
  return {
    benefit: language === "ar" ? arabic.benefit : getLocalizedZikrBenefit(zikr, language),
    meanings: arabic.meanings.flatMap<ReaderWordDefinition>((meaning) => {
      if (language === "ar") return [meaning];
      const translated = ENGLISH_DEFINITIONS[meaning.word];
      if (!translated || translated.arabicDefinition !== meaning.explanationArabic) return [];
      return [{ ...meaning, wordEnglish: translated.word, explanationEnglish: translated.definition }];
    }),
  };
}
