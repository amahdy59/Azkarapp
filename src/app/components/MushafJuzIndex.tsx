import { useId, useRef } from "react";
import { JUZS, RUB_START_PAGES, getHizbsForJuz, getSurahDisplayName } from "../content/surahInfo";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { Bookmark, Check } from "./icons";

/** Presentation only: preview never commits the reader's position. */
export function MushafJuzIndex({
  language,
  currentPage,
  currentJuz,
  previewJuz,
  onPreview,
  onNavigate,
  onPrepare,
}: {
  language: AppLanguage;
  currentPage: number;
  currentJuz: number;
  previewJuz: number;
  onPreview: (juz: number) => void;
  onNavigate: (page: number) => void;
  onPrepare: (page: number) => void;
}) {
  const detailsId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const selected = JUZS[previewJuz - 1]!;
  const selectedName = language === "ar" ? selected.nameArabic : selected.nameEnglish;
  return (
    <div className="mushaf-juz-layout">
      <section className="mushaf-index-section mushaf-juz-selector" aria-label={t(language, "mushaf.chooseJuz")}>
        <div className="mushaf-index-section-heading">
          <h3>{t(language, "mushaf.chooseJuz")}</h3>
          <span className="text-xs text-muted-foreground">{t(language, "mushaf.previewHint")}</span>
        </div>
        <div className="mushaf-juz-grid">
          {JUZS.map((juz) => {
            const current = juz.number === currentJuz;
            const preview = juz.number === previewJuz;
            const name = language === "ar" ? juz.nameArabic : juz.nameEnglish;
            return (
              <button
                key={juz.number}
                type="button"
                className="mushaf-index-choice mushaf-juz-choice"
                data-preview={preview || undefined}
                aria-pressed={preview}
                aria-current={current ? "true" : undefined}
                aria-controls={detailsId}
                aria-label={`${name} · ${formatNumerals(juz.number, language)}${current ? ` · ${t(language, "mushaf.readingPosition")}` : ""}`}
                title={t(language, "mushaf.pageLabel", { page: formatNumerals(juz.startPage, language) })}
                onClick={() => onPreview(juz.number)}
              >
                <span className="mushaf-juz-number">{formatNumerals(juz.number, language)}</span>
                <span className="mushaf-juz-state" aria-hidden="true">
                  {current && <Bookmark size={14} />}
                  {preview && <Check size={14} />}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mushaf-juz-legend text-xs text-muted-foreground">
          <span>
            <Bookmark size={14} aria-hidden="true" />
            {t(language, "mushaf.readingPosition")}
          </span>
          <span>
            <Check size={14} aria-hidden="true" />
            {t(language, "mushaf.previewSelection")}
          </span>
        </div>
        <button
          type="button"
          className="mushaf-index-action mushaf-juz-details-link"
          onClick={() => {
            heading.current?.focus();
          }}
        >
          {t(language, "mushaf.viewJuzDetails", { number: formatNumerals(previewJuz, language) })}
        </button>
      </section>
      <section
        id={detailsId}
        className="mushaf-index-section mushaf-juz-details"
        aria-labelledby={`${detailsId}-title`}
      >
        <div className="mushaf-index-section-heading">
          <h3 ref={heading} id={`${detailsId}-title`} tabIndex={-1}>
            {selectedName}
          </h3>
          <p className="text-xs text-muted-foreground">
            {getSurahDisplayName(selected.startSurahNumber, language)} ·{" "}
            {t(language, "reader.ayahLabel", { ayah: formatNumerals(selected.startAyah, language) })} ·{" "}
            {t(language, "mushaf.pageShort", { page: formatNumerals(selected.startPage, language) })}
          </p>
        </div>
        <p className="sr-only" role="status">
          {t(language, "mushaf.previewingJuz", { number: formatNumerals(previewJuz, language) })}
        </p>
        {getHizbsForJuz(previewJuz).map((hizb) => (
          <div key={hizb.hizbNumber} className="mushaf-hizb">
            <button
              type="button"
              className="mushaf-index-action mushaf-hizb-heading"
              onClick={() => onNavigate(hizb.startPage)}
              onMouseEnter={() => onPrepare(hizb.startPage)}
              onPointerDown={() => onPrepare(hizb.startPage)}
            >
              <span>{t(language, "mushaf.hizbLabel", { number: formatNumerals(hizb.hizbNumber, language) })}</span>
              <span className="text-xs text-muted-foreground">
                {t(language, "mushaf.pageShort", { page: formatNumerals(hizb.startPage, language) })}
              </span>
            </button>
            <div className="mushaf-quarter-grid">
              {hizb.quarters.map((quarter) => {
                const current =
                  currentPage >= quarter.startPage && currentPage < (RUB_START_PAGES[quarter.rubNumber] ?? 605);
                const title = `${t(language, "mushaf.quarterLabel", { number: formatNumerals(quarter.quarterNumber, language) })}${quarter.firstWord ? ` - ${quarter.firstWord}` : ""} - ${t(language, "mushaf.pageLabel", { page: formatNumerals(quarter.startPage, language) })}`;
                return (
                  <button
                    key={quarter.rubNumber}
                    type="button"
                    className="mushaf-index-choice mushaf-quarter"
                    title={title}
                    aria-current={current ? "true" : undefined}
                    data-current-quarter={current || undefined}
                    onClick={() => onNavigate(quarter.startPage)}
                    onMouseEnter={() => onPrepare(quarter.startPage)}
                    onPointerDown={() => onPrepare(quarter.startPage)}
                  >
                    <span className="text-xs text-muted-foreground">
                      {t(language, "mushaf.quarterShort", { number: formatNumerals(quarter.quarterNumber, language) })}
                      {current && <Bookmark size={13} aria-hidden="true" />}
                    </span>
                    {quarter.firstWord && (
                      <span className="mushaf-quarter-phrase" lang="ar" dir="rtl">
                        {quarter.firstWord}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {t(language, "mushaf.pageShort", { page: formatNumerals(quarter.startPage, language) })}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
