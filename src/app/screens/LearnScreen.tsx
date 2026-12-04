import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronDown, Download } from "../components/icons";
import { Header } from "../components/LayoutShells";
import { ScreenContainer } from "../components/ScreenContainer";
import { Button } from "../components/ui/button";
import { LearningOfflineActions } from "../components/LearningOfflineActions";
import { LearningLanguageChoices } from "../components/LearningLanguageChoices";
import { learningCatalogue, learningEditions, learningDescription, learningEditionNotice } from "../learning/catalogue";
import { updateLearningState } from "../learning/learningState";
import { cancelLearningDownload, startLearningDownload } from "../learning/learningDownloads";
import { useLearningOffline, useLearningPdf, useLearningState } from "../hooks/useLearningLibrary";
import { learningT } from "../i18n/learning";
import { worshipAvailabilityT } from "../i18n/worshipAvailability";
import type { AppLanguage } from "../types";
import type { LearningResource, LearningResourceId } from "../learning/types";
import { learningEditionId, type LearningLanguage } from "../learning/types";
import "./learn.css";
import type { WorshipGuideId } from "../learning/worshipIdentity";

declare const __LEARNING_REVIEW__: boolean;
const showGuides = import.meta.env.DEV || (typeof __LEARNING_REVIEW__ !== "undefined" && __LEARNING_REVIEW__);
const WorshipGuideCards = showGuides
  ? lazy(() => import("../components/WorshipGuideCards").then((module) => ({ default: module.WorshipGuideCards })))
  : () => null;

export function LearnScreen({
  language,
  direction,
  onBack,
  onOpenResource,
  onOpenGuide,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  onBack: () => void;
  onOpenResource: (id: LearningResourceId, unitId?: string, contentLanguage?: LearningLanguage) => void;
  onOpenGuide: (id: WorshipGuideId, stageId?: string) => void;
}) {
  const state = useLearningState();
  const editions = useMemo(() => learningEditions(language), [language]);
  const resources = useMemo(
    () =>
      learningCatalogue(language).map(
        (base) =>
          editions.find((edition) => edition.id === base.id && edition.language === state[base.id]?.contentLanguage) ||
          base,
      ),
    [language, editions, state],
  );
  const [storageNotice, setStorageNotice] = useState(false);
  const booksHeading = useRef<HTMLHeadingElement>(null);
  const { statuses, job } = useLearningOffline(resources);
  return (
    <ScreenContainer
      dir={direction}
      screenName={learningT(language, "title")}
      aria-label={learningT(language, "title")}
      role="region"
      tabIndex={0}
      className="learn-library overflow-y-auto focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
    >
      <div className="learn-library-body mx-auto w-full max-w-7xl px-page">
        <Header
          title={learningT(language, "title")}
          subtitle={learningT(language, "subtitle")}
          language={language}
          onBack={onBack}
          elevateOnScroll={false}
          style={{ position: "static", paddingInline: 0 }}
        />
        {showGuides && (
          <nav className="learn-destinations" aria-label={learningT(language, "exploreLearn")}>
            <Button
              variant="outline"
              onClick={() => {
                booksHeading.current?.scrollIntoView({ block: "start" });
                booksHeading.current?.focus({ preventScroll: true });
              }}
            >
              {learningT(language, "books")}
            </Button>
            <Button variant="outline" onClick={() => onOpenGuide("wudu", "lessons")}>
              {worshipAvailabilityT(language, "wudu")}
            </Button>
            <Button variant="outline" onClick={() => onOpenGuide("prayer", "lessons")}>
              {worshipAvailabilityT(language, "prayer")}
            </Button>
          </nav>
        )}
        <section aria-labelledby="learn-books-title" className="space-y-4 py-4">
          <div>
            <h2 ref={booksHeading} tabIndex={-1} id="learn-books-title" className="text-title font-bold">
              {learningT(language, "books")}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{learningT(language, "booksDescription")}</p>
          </div>
          <div className="learn-catalogue">
            {!resources.length && (
              <p role="status" className="text-muted-foreground">
                {learningT(language, "noBooks")}
              </p>
            )}
            {resources.map((resource) => (
              <article key={resource.id} className="learn-book-card" aria-labelledby={`title-${resource.id}`}>
                <div className="learn-book-summary">
                  <img
                    className="learn-book-cover"
                    src={`${import.meta.env.BASE_URL}images/learning-covers/${resource.id}-${resource.language}.webp`}
                    alt=""
                    width={72}
                    height={108}
                    loading="lazy"
                  />
                  <div className="min-w-0 space-y-2">
                    <p className="text-micro font-semibold text-primary">
                      {learningT(language, resource.language === "ar" ? "arabicContent" : "englishContent")}
                    </p>
                    <h3
                      id={`title-${resource.id}`}
                      lang={resource.language}
                      dir={resource.language === "ar" ? "rtl" : "ltr"}
                      className="text-lg font-bold leading-relaxed text-foreground"
                    >
                      {resource.title}
                    </h3>
                    <p
                      lang={resource.language}
                      dir={resource.language === "ar" ? "rtl" : "ltr"}
                      className="text-sm text-muted-foreground"
                    >
                      {resource.author}
                    </p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {learningDescription(language, resource.id)}
                </p>
                <LearningLanguageChoices
                  language={language}
                  value={resource.language}
                  choices={editions.filter((edition) => edition.id === resource.id).map((edition) => edition.language)}
                  onChange={(contentLanguage) => {
                    setStorageNotice(
                      !updateLearningState(resource.id, (previous) => ({ ...previous, contentLanguage })),
                    );
                  }}
                />
                {learningEditionNotice(language, resource) && (
                  <details className="learn-book-edition">
                    <summary>
                      <span>{learningEditionNotice(language, resource)}</span>
                      <ChevronDown aria-hidden="true" />
                    </summary>
                    <p>{learningEditionNotice(language, resource, true)}</p>
                  </details>
                )}
                <Button
                  className="mt-auto w-full"
                  onClick={() =>
                    onOpenResource(resource.id, state[learningEditionId(resource)]?.position?.unitId, resource.language)
                  }
                  aria-describedby={`title-${resource.id}`}
                >
                  <BookOpen aria-hidden="true" />
                  {learningT(language, state[learningEditionId(resource)]?.position ? "continue" : "read")}
                </Button>
                <details className="learn-book-downloads">
                  <summary>
                    <Download aria-hidden="true" />
                    <span>{learningT(language, "downloadOptions")}</span>
                    <ChevronDown className="learn-disclosure-icon" aria-hidden="true" />
                  </summary>
                  <div className="space-y-3">
                    <BookPdfDownload language={language} resource={resource} />
                    <LearningOfflineActions
                      language={language}
                      resourceId={learningEditionId(resource)}
                      status={statuses[learningEditionId(resource)]}
                      job={job}
                      onSave={() => void startLearningDownload(resource)}
                      onCancel={cancelLearningDownload}
                    />
                  </div>
                </details>
              </article>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">{learningT(language, "localProgress")}</p>
          <p role="status" className="text-sm">
            {storageNotice ? learningT(language, "sessionOnly") : ""}
          </p>
        </section>
        <Suspense fallback={null}>
          <WorshipGuideCards language={language} onOpen={onOpenGuide} />
        </Suspense>
      </div>
    </ScreenContainer>
  );
}

function BookPdfDownload({ language, resource }: { language: AppLanguage; resource: LearningResource }) {
  const pdf = useLearningPdf(resource);
  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        className="w-full"
        disabled={pdf.phase === "busy"}
        aria-describedby={`title-${resource.id}`}
        onClick={() => void pdf.download()}
      >
        <Download aria-hidden="true" />
        {learningT(language, pdf.phase === "busy" ? "pdfBusy" : "pdf")}
      </Button>
      <p role={pdf.phase === "failed" ? "alert" : "status"} className="text-sm text-muted-foreground">
        {pdf.phase === "failed"
          ? learningT(language, "pdfFailed")
          : pdf.phase === "saved"
            ? learningT(language, "pdfSaved")
            : ""}
      </p>
    </div>
  );
}
