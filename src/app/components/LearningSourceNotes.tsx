import { Children, useState, type ReactNode } from "react";
import { learningT } from "../i18n/learning";
import { Modal, SheetHeader } from "./ResponsiveSheet";
import { Button } from "./ui/button";
import { Info } from "./icons";
import type { LearningSourceNote } from "../learning/sourceNotes";
import type { AppLanguage } from "../types";

/** Source-specific editorial notes; source text and reading state are supplied by the screen. */
export function LearningSourceNotes({
  notes,
  language,
  sourceUnits,
  sourcePage,
  children,
}: {
  notes: readonly LearningSourceNote[];
  language: AppLanguage;
  sourceUnits?: readonly string[];
  sourcePage?: number;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (!notes.length && !Children.count(Children.toArray(children))) return null;
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={learningT(language, "sourceNotes")}
        aria-haspopup="dialog"
        data-note-source-units={sourceUnits?.join(",")}
        data-note-source-page={sourcePage !== undefined ? String(sourcePage) : undefined}
        onClick={() => setOpen(true)}
      >
        <Info aria-hidden="true" />
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        protectedSurface
        showCloseButton={false}
        language={language}
        title={learningT(language, "sourceNotes")}
        direction={language === "ar" ? "rtl" : "ltr"}
      >
        <SheetHeader
          title={learningT(language, "sourceNotes")}
          onClose={() => setOpen(false)}
          language={language}
          direction={language === "ar" ? "rtl" : "ltr"}
        />
        <aside
          role="note"
          className="learn-source-notes"
          data-note-source-units={sourceUnits?.join(",")}
          data-note-source-page={sourcePage !== undefined ? String(sourcePage) : undefined}
          lang={language}
          dir={language === "ar" ? "rtl" : "ltr"}
          aria-label={learningT(language, "sourceNotes")}
        >
          {notes.map((note) => (
            <section key={note.id} data-source-note={note.id}>
              <h3>{note.title[language]}</h3>
              <p>{note.explanation[language]}</p>
              {note.reading && (
                <figure>
                  <figcaption>{learningT(language, "primaryReading")}</figcaption>
                  <blockquote lang="ar" dir="rtl">
                    {note.reading}
                  </blockquote>
                </figure>
              )}
              <ul className="learn-source-note-links" aria-label={learningT(language, "primaryReferences")}>
                {note.references.map((reference) => (
                  <li key={`${reference.url}:${reference.collection.en}:${reference.number}`}>
                    <a href={reference.url} target="_blank" rel="noopener noreferrer">
                      <span>{reference.collection[language]}</span> <bdi dir="ltr">{reference.number}</bdi>
                      <span className="sr-only">{learningT(language, "sourceNewTab")}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {children}
        </aside>
      </Modal>
    </>
  );
}
