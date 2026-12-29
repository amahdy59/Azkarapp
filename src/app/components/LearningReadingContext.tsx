import { learningContextT } from "../i18n/learningContext";
import type { AppLanguage } from "../types";
import type { LearningLanguage } from "../learning/types";

/** Existing source title, labelled as reader context rather than inserted into the source tree. */
export function LearningReadingContext({
  title,
  language,
  contentLanguage,
}: {
  title: string;
  language: AppLanguage;
  contentLanguage: LearningLanguage;
}) {
  return (
    <div className="learn-reading-section-context" data-reading-section-context="">
      <p>{learningContextT(language)}</p>
      <h2 lang={contentLanguage} dir={contentLanguage === "ar" ? "rtl" : "ltr"}>
        {title}
      </h2>
    </div>
  );
}
