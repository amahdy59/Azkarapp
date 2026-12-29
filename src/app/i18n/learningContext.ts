import { translateDictionary } from "./index";
import type { AppLanguage } from "../types";

/** Reader-only interface copy stays separate from immutable publication build inputs. */
export function learningContextT(language: AppLanguage): string {
  return translateDictionary(
    language === "ar" ? { readingContext: "سياق القسم" } : { readingContext: "Section context" },
    "readingContext",
  );
}
