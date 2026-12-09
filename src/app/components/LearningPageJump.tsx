import { useId, useState } from "react";
import { ChevronDown } from "./icons";
import { Button } from "./ui/button";
import { learningPageTarget, type LearningReadingTarget } from "../learning/readingNavigation";
import { learningT } from "../i18n/learning";
import type { AppLanguage } from "../types";
import type { LearningPack } from "../learning/types";

export function LearningPageJump({
  language,
  pack,
  onNavigate,
}: {
  language: AppLanguage;
  pack: LearningPack;
  onNavigate: (id: string, target: LearningReadingTarget) => void;
}) {
  const id = useId();
  const [pageNumber, setPageNumber] = useState("");
  const [pageError, setPageError] = useState(false);
  return (
    <details className="learn-page-jump">
      <summary>
        <span>{learningT(language, "goToPage")}</span>
        <ChevronDown className="learn-disclosure-chevron" aria-hidden="true" />
      </summary>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const target = learningPageTarget(pack, pageNumber);
          setPageError(!target);
          if (target) onNavigate(target.id, { kind: "page" });
        }}
      >
        <label htmlFor={`${id}-page`}>{learningT(language, "pageNumber")}</label>
        <div className="learn-page-jump-controls">
          <input
            id={`${id}-page`}
            type="text"
            inputMode="numeric"
            dir="auto"
            value={pageNumber}
            aria-invalid={pageError || undefined}
            aria-describedby={`${id}-page-help`}
            onChange={(event) => {
              setPageNumber(event.target.value);
              setPageError(false);
            }}
          />
          <Button type="submit">{learningT(language, "go")}</Button>
        </div>
        <p id={`${id}-page-help`} role={pageError ? "alert" : undefined}>
          {learningT(language, pageError ? "pageNotFound" : "sourcePageHelp")}
        </p>
      </form>
    </details>
  );
}
