import { useMemo, useRef, useState } from "react";
import { ArrowNext, BookOpen, ChevronDown, Download, Info } from "../components/icons";
import { Header } from "../components/LayoutShells";
import { retryableScreen } from "../components/RetryableScreen";
import { ScreenContainer } from "../components/ScreenContainer";
import { Button } from "../components/ui/button";
import { LearningOfflineActions } from "../components/LearningOfflineActions";
import { LearningLanguageChoices } from "../components/LearningLanguageChoices";
import { LearningBookDetailsModal } from "../components/LearningBookDetailsModal";
import { learningCatalogue, learningEditions, learningDescription, learningEditionNotice } from "../learning/catalogue";
import { readableOfflineLabel } from "../learning/learningAssets";
import { updateLearningState } from "../learning/learningState";
import { cancelLearningDownload, startLearningDownload } from "../learning/learningDownloads";
import {
  useLearningOffline,
  useLearningPdf,
  useLearningReaderPreferences,
  useLearningState,
} from "../hooks/useLearningLibrary";
import { learningT } from "../i18n/learning";
import { nawawiT } from "../i18n/nawawi";
import { worshipAvailabilityT } from "../i18n/worshipAvailability";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
import type { LearningResource, LearningResourceId, PdfEdition } from "../learning/types";
import { learningEditionId, type LearningLanguage } from "../learning/types";
import { LearnWordReview } from "./LearnWordReview";
import { DailyLearningSection } from "../components/DailyLearningSection";
import "./learn.css";
import type { WorshipGuideId } from "../learning/worshipIdentity";

const WorshipGuideCards = retryableScreen(() =>
  Promise.all([
    import("../learning/worshipRuntimeData").then((module) => module.loadWorshipRuntimeData()),
    import("../components/WorshipGuideCards"),
  ]).then(([, module]) => ({ default: module.WorshipGuideCards })),
);

export function LearnScreen({
  language,
  direction,
  onBack,
  onOpenResource,
  onOpenGuide,
  onOpenNawawi,
  onOpenDailyHadith,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  onBack: () => void;
  onOpenNawawi?: () => void;
  onOpenDailyHadith: () => void;
  onOpenDailyAyah?: (page: number, verseKey: string) => void;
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
  const [detailsResourceId, setDetailsResourceId] = useState<LearningResourceId | null>(null);
  const hadithHeading = useRef<HTMLHeadingElement>(null);
  const booksHeading = useRef<HTMLHeadingElement>(null);
  const { statuses, job } = useLearningOffline(resources);
  const prefs = useLearningReaderPreferences();
  const preferredPdfTheme: PdfEdition =
    prefs.readerTheme === "dark" ? "dark" : prefs.readerTheme === "navy" ? "navy" : "light";
  const detailsResource = resources.find((item) => item.id === detailsResourceId) || null;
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
        <nav className="learn-destinations" aria-label={learningT(language, "exploreLearn")}>
          <Button
            variant="outline"
            data-destination="section"
            onClick={() => {
              booksHeading.current?.scrollIntoView({ block: "start" });
              booksHeading.current?.focus({ preventScroll: true });
            }}
          >
            <BookOpen className="learn-destination-icon" aria-hidden="true" />
            {learningT(language, "books")}
          </Button>
          {onOpenNawawi && (
            <Button
              variant="outline"
              data-destination="section"
              aria-controls="learn-hadith"
              onClick={() => {
                hadithHeading.current?.scrollIntoView({ block: "start" });
                hadithHeading.current?.focus({ preventScroll: true });
              }}
            >
              <BookOpen className="learn-destination-icon" aria-hidden="true" />
              {nawawiT(language, "hadithCategory")}
            </Button>
          )}
          <Button variant="outline" data-destination="course" onClick={() => onOpenGuide("wudu", "lessons")}>
            <span>{worshipAvailabilityT(language, "wudu")}</span>
            <ArrowNext className="learn-destination-arrow" aria-hidden="true" />
          </Button>
          <Button variant="outline" data-destination="course" onClick={() => onOpenGuide("prayer", "lessons")}>
            <span>{worshipAvailabilityT(language, "prayer")}</span>
            <ArrowNext className="learn-destination-arrow" aria-hidden="true" />
          </Button>
        </nav>
        <LearnWordReview language={language} />
        <DailyLearningSection language={language} onOpenPage={onOpenDailyHadith} />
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
            {resources.map((resource) => {
              const idKey = learningEditionId(resource);
              const savedPos = state[idKey]?.position?.unitId;
              const pageNum = savedPos?.startsWith("p-") ? Number(savedPos.slice(2)) : undefined;
              const offlineLabel =
                job?.phase === "saving" && job.resourceId === idKey ? undefined : readableOfflineLabel(statuses[idKey]);
              return (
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
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="learn-book-lang-pill">
                          {learningT(language, resource.language === "ar" ? "arabicContent" : "englishContent")}
                        </span>
                        {offlineLabel && (
                          <span className="learn-book-offline-pill">{learningT(language, offlineLabel)}</span>
                        )}
                      </div>
                      <h3
                        id={`title-${resource.id}`}
                        lang={resource.language}
                        dir={resource.language === "ar" ? "rtl" : "ltr"}
                        className="text-lg font-bold leading-snug text-foreground"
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
                      {pageNum && (
                        <p className="learn-book-progress-label">
                          {learningT(language, "continueBanner", { page: formatNumerals(pageNum, language) })}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="learn-book-card-actions mt-auto">
                    <Button
                      className="flex-1"
                      onClick={() => onOpenResource(resource.id, savedPos, resource.language)}
                      aria-describedby={`title-${resource.id}`}
                    >
                      <BookOpen aria-hidden="true" />
                      {learningT(language, savedPos ? "continue" : "read")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="learn-book-details-trigger"
                      aria-haspopup="dialog"
                      aria-label={`${learningT(language, "bookDetails")}: ${resource.title}`}
                      onClick={() => setDetailsResourceId(resource.id)}
                    >
                      <Info aria-hidden="true" />
                      <span>{learningT(language, "bookDetails")}</span>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
          <LearningBookDetailsModal
            open={detailsResource !== null}
            onClose={() => setDetailsResourceId(null)}
            language={language}
            direction={direction}
            bookLanguage={detailsResource?.language}
            title={detailsResource?.title || ""}
            author={detailsResource?.author || ""}
            description={detailsResource ? learningDescription(language, detailsResource.id) : ""}
          >
            {detailsResource && (
              <div className="space-y-4">
                <LearningLanguageChoices
                  language={language}
                  value={detailsResource.language}
                  choices={editions
                    .filter((edition) => edition.id === detailsResource.id)
                    .map((edition) => edition.language)}
                  onChange={(contentLanguage) => {
                    setStorageNotice(
                      !updateLearningState(detailsResource.id, (previous) => ({ ...previous, contentLanguage })),
                    );
                  }}
                />
                {learningEditionNotice(language, detailsResource) && (
                  <details className="learn-book-edition">
                    <summary>
                      <span>{learningEditionNotice(language, detailsResource)}</span>
                      <ChevronDown aria-hidden="true" />
                    </summary>
                    <p>{learningEditionNotice(language, detailsResource, true)}</p>
                  </details>
                )}
                <div className="learn-book-downloads">
                  <BookPdfDownload language={language} resource={detailsResource} defaultEdition={preferredPdfTheme} />
                  <LearningOfflineActions
                    language={language}
                    resourceId={learningEditionId(detailsResource)}
                    status={statuses[learningEditionId(detailsResource)]}
                    job={job}
                    onSave={() => void startLearningDownload(detailsResource)}
                    onCancel={cancelLearningDownload}
                  />
                </div>
              </div>
            )}
          </LearningBookDetailsModal>
          <p className="text-sm text-muted-foreground">{learningT(language, "localProgress")}</p>
          <p role="status" className="text-sm">
            {storageNotice ? learningT(language, "sessionOnly") : ""}
          </p>
        </section>
        {onOpenNawawi && (
          <section aria-labelledby="learn-hadith" className="space-y-4 py-4">
            <h2 ref={hadithHeading} tabIndex={-1} id="learn-hadith" className="text-title font-bold">
              {nawawiT(language, "hadithCategory")}
            </h2>
            <div className="learn-catalogue learn-hadith-catalogue">
              <article className="learn-book-card" aria-labelledby="learn-nawawi-title">
                <div className="learn-book-summary">
                  <BookOpen className="size-10 text-primary" aria-hidden="true" />
                  <div>
                    <h3 id="learn-nawawi-title" className="text-title font-bold">
                      {nawawiT(language, "nawawi")}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {nawawiT(language, "resultCount", { count: formatNumerals(42, language) })}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{nawawiT(language, "collectionDescription")}</p>
                <div className="learn-book-card-actions mt-auto">
                  <Button className="flex-1" onClick={onOpenNawawi} aria-label={nawawiT(language, "nawawi")}>
                    <BookOpen aria-hidden="true" />
                    {nawawiT(language, "hadithIndex")}
                  </Button>
                </div>
              </article>
            </div>
          </section>
        )}
        <WorshipGuideCards language={language} onOpen={onOpenGuide} />
      </div>
    </ScreenContainer>
  );
}

function BookPdfDownload({
  language,
  resource,
  defaultEdition,
}: {
  language: AppLanguage;
  resource: LearningResource;
  defaultEdition: PdfEdition;
}) {
  const pdf = useLearningPdf(resource, defaultEdition);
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
        {learningT(language, pdf.phase === "busy" ? "pdfBusy" : "exportPdfPrimary", {
          theme: learningT(language, pdf.edition),
        })}
      </Button>
      <details className="text-sm">
        <summary className="cursor-pointer py-1 text-muted-foreground">
          {learningT(language, "exportPdfOtherAppearance")}
        </summary>
        <div className="mt-2 flex flex-wrap gap-2">
          {(["light", "dark", "navy"] as PdfEdition[]).map((edition) => (
            <label key={edition} className="learn-radio">
              <input
                type="radio"
                name={`learn-library-pdf-${resource.id}`}
                checked={pdf.edition === edition}
                onChange={() => pdf.setEdition(edition)}
              />
              {learningT(language, edition)}
            </label>
          ))}
        </div>
      </details>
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
