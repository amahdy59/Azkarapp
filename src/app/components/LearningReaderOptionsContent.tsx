import { useState, type ReactNode } from "react";
import { ChevronDown, Download } from "./icons";
import { LearningLanguageChoices } from "./LearningLanguageChoices";
import { LearningOfflineActions } from "./LearningOfflineActions";
import { TabList, tabPanelProps } from "./Tabs";
import { Button } from "./ui/button";
import { formatNumerals } from "../formatting";
import { learningT } from "../i18n/learning";
import { learningEditionNotice } from "../learning/catalogue";
import type { LearningOfflineStatus } from "../learning/learningAssets";
import type { LearningDownload } from "../learning/learningDownloads";
import type { LearningLineSpacing, LearningReaderPreferences, LearningReaderTheme } from "../learning/learningState";
import type { LearningLanguage, LearningPack, LearningResource, PdfEdition } from "../learning/types";
import type { AppLanguage, TextSizeOption } from "../types";

function BookSetting({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="learn-reader-setting">
      <legend>{title}</legend>
      {children}
    </fieldset>
  );
}

export function LearningReaderOptionsContent({
  idPrefix,
  language,
  direction,
  resource,
  editions,
  pack,
  textSize,
  onTextSizeChange,
  prefs,
  onUpdatePrefs,
  onChangeLanguage,
  offlineStatus,
  downloadJob,
  onSaveOffline,
  onCancelDownload,
  pdf,
  onGoToCover,
}: {
  idPrefix: string;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  resource: LearningResource;
  editions: readonly LearningResource[];
  pack: LearningPack | null;
  textSize: TextSizeOption;
  onTextSizeChange: (size: TextSizeOption) => void;
  prefs: LearningReaderPreferences;
  onUpdatePrefs: (patch: Partial<LearningReaderPreferences>) => void;
  onChangeLanguage: (nextLanguage: LearningLanguage) => void;
  offlineStatus?: LearningOfflineStatus;
  downloadJob: LearningDownload | null;
  onSaveOffline: () => void;
  onCancelDownload: () => void;
  pdf: {
    edition: PdfEdition;
    setEdition: (edition: PdfEdition) => void;
    phase: "idle" | "busy" | "saved" | "failed";
    download: () => Promise<void>;
  };
  onGoToCover: () => void;
}) {
  const [tab, setTab] = useState<"display" | "about">("display");

  return (
    <div className="learn-reader-options">
      <TabList
        value={tab}
        onChange={setTab}
        direction={direction}
        idPrefix={`${idPrefix}-opts`}
        aria-label={learningT(language, "options")}
        className="learn-contents-tabs learn-options-tabs flex flex-wrap gap-1"
        itemClassName={() =>
          "flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-ring"
        }
        tabs={[
          { value: "display", label: learningT(language, "displaySection") },
          { value: "about", label: learningT(language, "aboutBookSection") },
        ]}
      />

      {tab === "display" && (
        <div {...tabPanelProps(`${idPrefix}-opts`, "display")} className="learn-reader-options-body">
          <p className="learn-reader-settings-help">{learningT(language, "readerFollowAppHelp")}</p>
          <BookSetting title={learningT(language, "readerTextSize")}>
            <div className="learn-select-wrap">
              <select
                className="learn-reader-size-select"
                aria-label={learningT(language, "readerTextSize")}
                value={prefs.readerTextStep}
                onChange={(event) => onUpdatePrefs({ readerTextStep: Number(event.target.value) })}
              >
                <option value={0}>{learningT(language, "readerSizeFollowApp")}</option>
                {[1, 2, 3, 4, 5, 6].map((step) => (
                  <option key={step} value={step}>
                    {formatNumerals(90 + step * 10, language)}
                    {language === "ar" ? "\u066A" : "%"}
                  </option>
                ))}
              </select>
              <ChevronDown className="learn-select-chevron" aria-hidden="true" />
            </div>
            {prefs.readerTextStep === 0 && (
              <details className="learn-app-text-setting">
                <summary className="learn-options-summary">
                  <span>{learningT(language, "textSize")}</span>
                  <ChevronDown className="learn-disclosure-chevron" aria-hidden="true" />
                </summary>
                <div className="flex flex-wrap gap-2">
                  {(["small", "medium", "large"] as const).map((size) => (
                    <label key={size} className="learn-radio">
                      <input
                        type="radio"
                        name="learn-text-size"
                        checked={textSize === size}
                        onChange={() => onTextSizeChange(size)}
                      />
                      {learningT(language, size)}
                    </label>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">{learningT(language, "sizeHelp")}</p>
              </details>
            )}
          </BookSetting>

          <BookSetting title={learningT(language, "lineSpacing")}>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["compact", "spacingCompact"],
                  ["comfortable", "spacingComfortable"],
                  ["relaxed", "spacingRelaxed"],
                ] as const
              ).map(([value, key]) => (
                <label key={value} className="learn-radio">
                  <input
                    type="radio"
                    name="learn-line-spacing"
                    checked={prefs.lineSpacing === value}
                    onChange={() => onUpdatePrefs({ lineSpacing: value as LearningLineSpacing })}
                  />
                  {learningT(language, key)}
                </label>
              ))}
            </div>
          </BookSetting>

          <BookSetting title={learningT(language, "readingTheme")}>
            <div className="learn-reader-themes">
              {(
                [
                  ["app", "themeFollowApp"],
                  ["light", "themeLight"],
                  ["paper", "themePaper"],
                  ["dark", "themeDark"],
                  ["navy", "themeNavy"],
                ] as const
              ).map(([value, key]) => (
                <label key={value} className={`learn-radio${value === "app" ? " learn-radio-full" : ""}`}>
                  <input
                    type="radio"
                    name="learn-reader-theme"
                    aria-label={learningT(language, key)}
                    checked={prefs.readerTheme === value}
                    onChange={() => onUpdatePrefs({ readerTheme: value as LearningReaderTheme })}
                  />
                  <span className="learn-theme-swatch" data-swatch={value} aria-hidden="true" />
                  <span className="learn-radio-label">{learningT(language, key)}</span>
                </label>
              ))}
            </div>
          </BookSetting>

          <BookSetting title={learningT(language, "readingMode")}>
            <div className="flex flex-wrap gap-2">
              {(["paged", "continuous"] as const).map((mode) => (
                <label key={mode} className="learn-radio">
                  <input
                    type="radio"
                    name="learn-reading-mode"
                    checked={prefs.readingMode === mode}
                    onChange={() => onUpdatePrefs({ readingMode: mode })}
                  />
                  {learningT(language, mode)}
                </label>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{learningT(language, "pagedCompleteNote")}</p>
          </BookSetting>
        </div>
      )}

      {tab === "about" && (
        <div {...tabPanelProps(`${idPrefix}-opts`, "about")} className="learn-reader-options-body">
          <LearningLanguageChoices
            language={language}
            value={resource.language}
            choices={editions.map((edition) => edition.language)}
            onChange={onChangeLanguage}
          />
          {!editions.some((edition) => edition.language === "en") && (
            <p className="text-sm text-muted-foreground">{learningT(language, "englishNotAvailable")}</p>
          )}

          <details className="group border-t border-border/60 pt-3" data-testid="learning-file-tools">
            <summary className="learn-options-summary text-sm font-semibold">
              <span>{learningT(language, "fileTools")}</span>
              <ChevronDown className="learn-disclosure-chevron" aria-hidden="true" />
            </summary>
            <section aria-label={learningT(language, "offlineTitle")} className="space-y-2">
              <h2 className="font-bold">{learningT(language, "offlineTitle")}</h2>
              <LearningOfflineActions
                language={language}
                resourceId={resource.language === "en" ? `${resource.id}:en` : resource.id}
                status={offlineStatus}
                job={downloadJob}
                onSave={onSaveOffline}
                onCancel={onCancelDownload}
              />
            </section>
            <section aria-label={learningT(language, "pdf")} className="mt-4 space-y-3">
              <h2 className="font-bold">{learningT(language, "pdf")}</h2>
              <p className="text-sm text-muted-foreground">{learningT(language, "pdfHelp")}</p>
              <Button disabled={pdf.phase === "busy"} onClick={() => void pdf.download()}>
                <Download aria-hidden="true" />
                {learningT(language, pdf.phase === "busy" ? "pdfBusy" : "exportPdfPrimary", {
                  theme: learningT(language, pdf.edition),
                })}
              </Button>
              <details>
                <summary className="learn-options-summary text-sm text-muted-foreground">
                  <span>{learningT(language, "exportPdfOtherAppearance")}</span>
                  <ChevronDown className="learn-disclosure-chevron" aria-hidden="true" />
                </summary>
                <fieldset disabled={pdf.phase === "busy"} className="mt-2">
                  <legend className="mb-2 text-sm font-semibold">{learningT(language, "edition")}</legend>
                  <div className="flex flex-wrap gap-2">
                    {(["light", "dark", "navy"] as PdfEdition[]).map((edition) => (
                      <label key={edition} className="learn-radio">
                        <input
                          type="radio"
                          name="learn-pdf-edition"
                          checked={pdf.edition === edition}
                          onChange={() => pdf.setEdition(edition)}
                        />
                        {learningT(language, edition)}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </details>
              <p
                role={pdf.phase === "failed" ? "alert" : "status"}
                className={pdf.phase === "saved" || pdf.phase === "failed" ? "text-sm" : "sr-only"}
              >
                {pdf.phase === "saved"
                  ? learningT(language, "pdfSaved")
                  : pdf.phase === "failed"
                    ? learningT(language, "pdfFailed")
                    : ""}
              </p>
            </section>
          </details>

          {learningEditionNotice(language, resource) && (
            <details>
              <summary className="learn-options-summary font-semibold">
                <span>{learningT(language, "editionStatus")}</span>
                <ChevronDown className="learn-disclosure-chevron" aria-hidden="true" />
              </summary>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {learningEditionNotice(language, resource, true)}
              </p>
            </details>
          )}

          {pack && (
            <Button variant="outline" onClick={onGoToCover}>
              {learningT(language, "backToCover")}
            </Button>
          )}
          <p className="text-sm text-muted-foreground">{learningT(language, "localProgress")}</p>
        </div>
      )}
    </div>
  );
}
