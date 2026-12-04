import { learningT } from "../i18n/learning";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
import type { LearningEndnote } from "../learning/readingEndnotes";
import { LearningContent } from "./LearningContent";
import { Button } from "./ui/button";
import { ArrowPrevious } from "./icons";

export function LearningEndnotes({
  notes,
  language,
  linkFor,
  onNavigate,
  onReturn,
}: {
  notes: LearningEndnote[];
  language: AppLanguage;
  linkFor: (unitId: string) => string;
  onNavigate: (unitId: string) => void;
  onReturn: (unitId: string) => void;
}) {
  if (!notes.length) return null;
  return (
    <section className="learn-endnotes" aria-labelledby="learning-endnotes-title">
      <h2 id="learning-endnotes-title">{learningT(language, "bookEndnotes")}</h2>
      <ol>
        {notes.map((note) => (
          <li key={note.number} id={`learning-endnote-${note.number}`} tabIndex={-1}>
            <h3>
              {formatNumerals(note.number, language)} ·{" "}
              {learningT(language, "sourcePage", { page: formatNumerals(note.sourcePage, language) })}
            </h3>
            <div lang="en" dir="ltr">
              <LearningContent
                nodes={note.node.children}
                images={{}}
                linkFor={linkFor}
                onNavigate={onNavigate}
                includeStyles={false}
              />
            </div>
            <Button variant="ghost" onClick={() => onReturn(note.unitId)}>
              <ArrowPrevious aria-hidden="true" />
              {learningT(language, "returnToPassage")}
            </Button>
          </li>
        ))}
      </ol>
    </section>
  );
}
