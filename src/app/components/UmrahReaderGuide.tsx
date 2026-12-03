import { ChevronDown } from "./icons";
import { learningT } from "../i18n/learning";
import { umrahSections, umrahOriginalPageUrl, umrahPageReferences } from "../learning/umrahReader";
import type { LearningLanguage } from "../learning/types";
import { UmrahStageArtwork } from "./UmrahStageArtwork";
import { LearningDiagram } from "./LearningDiagram";

export function UmrahReaderGuide({
  page,
  language,
  linkFor,
  onNavigate,
}: {
  page: number;
  language: LearningLanguage;
  linkFor: (id: string) => string;
  onNavigate: (id: string) => void;
}) {
  const section = umrahSections.find((s) => page >= s.page && page <= s.end)!;
  return (
    <aside
      className="learn-umrah-guide"
      lang={language}
      dir={language === "ar" ? "rtl" : "ltr"}
      aria-label={learningT(language, "umrahBookGuide")}
    >
      <details>
        <summary>
          <UmrahStageArtwork stage={section.artwork} />
          <span>
            <small>{learningT(language, "umrahCurrentSection")}</small>
            <b>{learningT(language, section.label)}</b>
          </span>
          <ChevronDown className="learn-guide-disclosure" aria-hidden="true" />
        </summary>
        <nav aria-label={learningT(language, "umrahBookGuide")}>
          <ol>
            {umrahSections.map((s) => (
              <li key={s.page}>
                <a
                  href={linkFor(`p-${s.page}`)}
                  aria-current={s === section ? "location" : undefined}
                  onClick={(event) => {
                    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    onNavigate(`p-${s.page}`);
                  }}
                >
                  <UmrahStageArtwork stage={s.artwork} />
                  <span>{learningT(language, s.label)}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </details>
    </aside>
  );
}

export function UmrahReaderDiagram({ page, language }: { page: number; language: LearningLanguage }) {
  const kind = page === 35 || page === 59 ? "tawaf" : page === 43 || page === 66 ? "sai" : undefined;
  if (!kind) return null;
  return (
    <LearningDiagram
      kind={kind}
      language={language}
      title={learningT(language, kind === "tawaf" ? "umrahTawafVisual" : "umrahSaiVisual")}
      description={learningT(language, kind === "tawaf" ? "umrahTawafVisualDetail" : "umrahSaiVisualDetail")}
    >
      {learningT(language, "umrahDiagramCaption")}
    </LearningDiagram>
  );
}

export function UmrahReaderReferences({ page, language }: { page: number; language: LearningLanguage }) {
  const links = umrahPageReferences(page, language);
  const original = umrahOriginalPageUrl(page);
  if (!original) return null;
  return (
    <aside
      className="learn-umrah-references"
      lang={language}
      dir={language === "ar" ? "rtl" : "ltr"}
      aria-label={learningT(language, "umrahPageReferences")}
      data-umrah-references={page}
    >
      <h3>{learningT(language, "umrahPageReferences")}</h3>
      <a className="learn-original-reference" href={original} target="_blank" rel="noopener noreferrer">
        {learningT(language, "umrahOriginalReference", { page })}
        <span className="sr-only">{learningT(language, "sourceNewTab")}</span>
      </a>
      {links.length > 0 && (
        <details>
          <summary>{learningT(language, "umrahAdditionalReferences", { count: links.length })}</summary>
          <ul>
            {links.map((link) => (
              <li key={link.id}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  <bdi>{link.label}</bdi>
                  <span className="sr-only">{learningT(language, "sourceNewTab")}</span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </aside>
  );
}
