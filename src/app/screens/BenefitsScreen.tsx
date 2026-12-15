import { PEER_TAB_SELECTED } from "../components/ui/controlStyles";
import { QURAN_TEXT_STYLE } from "../quranTypography";
import { QuranVerseText } from "../components/QuranVerseText";
/* The scroll region is intentionally keyboard-focusable so Page Down/arrow
   scrolling works before a user reaches its first link. */
/* eslint-disable jsx-a11y/no-noninteractive-tabindex */
import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Header } from "../components/LayoutShells";
import { ScreenContainer } from "../components/ScreenContainer";
import { TabList, tabPanelProps } from "../components/Tabs";
import { Share2 } from "../components/icons";
import type { ShareItem } from "../share/shareLayout";
import {
  HADITH_DHIKR_EVIDENCE,
  QURAN_DHIKR_EVIDENCE,
  localizeBenefitText,
  type BenefitEvidence,
} from "../content/zikrBenefits";
import { WIRD_SALAF_EVIDENCE, type WirdEvidence } from "../content/wirdBenefits";
import { formatNumerals } from "../formatting";
import { benefitEvidenceCitation } from "../benefitEvidencePresentation";
import { t } from "../i18n";
import type { AppLanguage } from "../types";

const CollectionShareModal = lazy(() =>
  import("../components/CollectionShareModal").then((module) => ({ default: module.CollectionShareModal })),
);

const BENEFITS_BATCH_SIZE = 15;
type BenefitsView = "quran" | "hadith" | "salaf";
type UnifiedEvidence = BenefitEvidence | WirdEvidence;
const SECTION_ORDER: readonly BenefitsView[] = ["quran", "hadith", "salaf"];

export function buildWhatsAppBenefitUrl(message: string) {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function benefitEvidenceToShareItem(item: UnifiedEvidence, language: AppLanguage): ShareItem {
  const isQuran = item.kind === "quran";
  const title = localizeBenefitText(item.title, language);
  const text = isQuran ? item.text.ar : localizeBenefitText(item.text, language);
  const meaning = isQuran || language === "ar" ? item.text.en : undefined;
  const attribution = "attribution" in item && item.attribution ? localizeBenefitText(item.attribution, language) : "";
  const source = [attribution, benefitEvidenceCitation(item, language)].filter(Boolean).join(" · ");

  return {
    id: item.id,
    canonicalKey: isQuran ? item.id : undefined,
    arabicText: text,
    quranText: isQuran,
    textDirection: isQuran || language === "ar" ? "rtl" : "ltr",
    hideRepetition: true,
    title: isQuran ? undefined : title,
    translation: meaning,
    sourceReference: source,
    readingUrl: item.sourceUrl,
    language,
  };
}

function EvidenceCard({
  item,
  language,
  onShare,
}: {
  item: UnifiedEvidence;
  language: AppLanguage;
  onShare: (item: UnifiedEvidence) => void;
}) {
  const title = localizeBenefitText(item.title, language);
  const text = item.kind === "quran" ? item.text.ar : localizeBenefitText(item.text, language);
  const meaning = item.kind === "quran" && language === "en" ? item.text.en : "";
  const attribution = "attribution" in item && item.attribution ? localizeBenefitText(item.attribution, language) : "";
  const source = benefitEvidenceCitation(item, language);

  return (
    <article className="flex flex-col rounded-3xl border border-border bg-card p-5 text-start shadow-raised sm:p-6">
      {item.kind !== "quran" && (
        <h2 className="text-base font-black leading-7 text-foreground" dir="auto">
          {title}
        </h2>
      )}
      <p
        className={`font-semibold text-foreground ${item.kind === "quran" ? "zikr-text text-lg leading-[2.05]" : "mt-3 text-subtitle leading-7"}`}
        style={item.kind === "quran" ? QURAN_TEXT_STYLE : undefined}
        dir={item.kind === "quran" ? "rtl" : "auto"}
        lang={item.kind === "quran" ? "ar" : undefined}
      >
        {item.kind === "quran" ? <QuranVerseText text={text} language={language} canonicalKey={item.id} /> : text}
      </p>
      {meaning && <p className="mt-3 text-sm font-semibold leading-7 text-muted-foreground">{meaning}</p>}
      {attribution && (
        <p className="mt-3 text-label font-black text-primary" dir="auto">
          {attribution}
        </p>
      )}
      <footer className="mt-auto flex items-center justify-between gap-3 pt-4">
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="min-w-0 rounded text-xs font-bold leading-5 text-muted-foreground underline decoration-primary/45 underline-offset-4 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          dir="auto"
        >
          {source}
        </a>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            onShare(item);
          }}
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          aria-label={t(language, "benefits.shareBenefitAria", { category: title })}
          title={t(language, "benefits.shareBenefit")}
        >
          <Share2 size={18} aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}

import "../components/reading-header-surface.css";
import { READING_HEADER_ACTION_CLASS } from "../components/ReadingHeaderSurface";
import { CategoryDiscoveryImage } from "../components/CategoryDiscoveryImage";
import type { ThemeMode } from "../types";

export function BenefitsScreen({
  language,
  direction,
  onBack,
  showImages = false,
  themeMode = "light",
}: {
  showImages?: boolean;
  themeMode?: ThemeMode;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  onBack: () => void;
}) {
  const [activeSection, setActiveSection] = useState<BenefitsView>("quran");
  const [visibleCount, setVisibleCount] = useState(BENEFITS_BATCH_SIZE);
  const [sharingEvidence, setSharingEvidence] = useState<UnifiedEvidence | null>(null);
  const [sharingAllTab, setSharingAllTab] = useState(false);
  const evidenceBySection: Readonly<Record<BenefitsView, readonly UnifiedEvidence[]>> = {
    quran: QURAN_DHIKR_EVIDENCE,
    hadith: HADITH_DHIKR_EVIDENCE,
    salaf: WIRD_SALAF_EVIDENCE,
  };
  const evidenceItems = evidenceBySection[activeSection];
  const total = evidenceItems.length;
  const visibleEvidence = evidenceItems.slice(0, visibleCount);
  const tabs = useMemo(
    () =>
      SECTION_ORDER.map((section) => ({
        value: section,
        label: t(language, `benefits.${section}Tab`, {
          count: formatNumerals(
            section === "quran"
              ? QURAN_DHIKR_EVIDENCE.length
              : section === "hadith"
                ? HADITH_DHIKR_EVIDENCE.length
                : WIRD_SALAF_EVIDENCE.length,
            language,
          ),
        }),
        testId: `benefits-tab-${section}`,
      })),
    [language],
  );

  useEffect(() => setVisibleCount(BENEFITS_BATCH_SIZE), [activeSection, language]);

  return (
    <ScreenContainer dir={direction} className="relative !pb-0" screenName={t(language, "benefits.title")}>
      <div
        data-reading-chrome
        data-testid={showImages ? "zikr-importance-photo" : undefined}
        className={showImages ? "reader-photo-header" : "shrink-0"}
      >
        {showImages && <CategoryDiscoveryImage category="zikr_importance" themeMode={themeMode} />}
        <Header
          pageGutters
          title={t(language, "benefits.title")}
          subtitle={t(language, "benefits.subtitle")}
          onBack={onBack}
          language={language}
          elevateOnScroll={false}
          backButtonClassName={showImages ? READING_HEADER_ACTION_CLASS : undefined}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col">
        {/* The filter sits outside the scroll region, not sticky inside it.
            Sticky put it in the same scroll box as the cards, which meant its
            background had to be stretched back over the region's gutters and its
            top padding to hide them — and both of those bleeds were measured
            against a 20px gutter the region only has on a phone. From the small
            tier up the gutter is 24px and the top padding was never covered at
            all, so cards surfaced in a strip above the filter and down both
            sides of it. A sibling of the scroll region cannot be scrolled over
            at any width, and needs no bleed to prove it. */}
        <div
          className="w-full shrink-0 px-page pb-3 pt-3 flex flex-wrap sm:flex-nowrap items-center gap-2"
          data-testid="benefits-filter-bar"
        >
          <div className="flex-[1_1_17rem] min-w-0">
            <TabList
              value={activeSection}
              onChange={setActiveSection}
              tabs={tabs}
              direction={direction}
              idPrefix="benefits"
              aria-label={t(language, "benefits.sectionsLabel")}
              indicatorClassName="bg-primary/10"
              className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2 rounded-2xl border border-border bg-card p-1"
              itemClassName={(selected) =>
                `min-h-11 rounded-xl px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                  selected ? PEER_TAB_SELECTED : "text-muted-foreground hover:bg-muted"
                }`
              }
            />
          </div>
          <button
            type="button"
            data-testid="share-benefits-collection-button"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              setSharingAllTab(true);
            }}
            className="flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-btn border border-border bg-card px-3 text-label font-bold text-foreground shadow-xs transition-[color,background-color,border-color,box-shadow,transform] hover:bg-muted active:scale-95 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            aria-label={t(language, "benefits.shareTabCollectionAria", {
              tab: t(language, `benefits.${activeSection}Tab`, { count: formatNumerals(total, language) }),
            })}
            title={t(language, "benefits.shareTabCollection")}
          >
            <Share2 size={16} aria-hidden="true" />
            <span className="hidden sm:inline">{t(language, "benefits.shareTabCollection")}</span>
          </button>
        </div>

        <div
          role="region"
          aria-label={t(language, "benefits.title")}
          tabIndex={0}
          className="w-full min-h-0 flex-1 overflow-y-auto px-page pb-8 pt-1 outline-none focus-visible:ring-1 focus-visible:ring-ring/40"
          data-testid="benefits-scroll-region"
        >
          <section
            {...tabPanelProps("benefits", activeSection)}
            className="rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
            data-testid={`benefits-panel-${activeSection}`}
          >
            <div className="grid gap-3.5 lg:grid-cols-2" data-testid="benefits-list">
              {visibleEvidence.map((item) => (
                <EvidenceCard key={item.id} item={item} language={language} onShare={(ev) => setSharingEvidence(ev)} />
              ))}
            </div>

            <p className="mt-4 text-center text-xs font-semibold text-muted-foreground" aria-live="polite">
              {t(language, "benefits.showing", {
                visible: formatNumerals(Math.min(visibleCount, total), language),
                total: formatNumerals(total, language),
              })}
            </p>

            {visibleCount < total && (
              <button
                type="button"
                onClick={() => setVisibleCount((current) => Math.min(current + BENEFITS_BATCH_SIZE, total))}
                className="mx-auto mt-3 flex min-h-11 items-center justify-center rounded-2xl border border-primary/35 bg-primary/10 px-5 text-sm font-black text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                data-testid="benefits-load-more"
              >
                {t(language, "benefits.loadMore", {
                  count: formatNumerals(Math.min(BENEFITS_BATCH_SIZE, total - visibleCount), language),
                })}
              </button>
            )}
          </section>
        </div>

        {(sharingEvidence || sharingAllTab) && (
          <Suspense fallback={null}>
            <CollectionShareModal
              open
              dialogTitle={t(language, sharingEvidence ? "benefits.shareBenefit" : "benefits.shareTabCollection")}
              onClose={() => {
                setSharingEvidence(null);
                setSharingAllTab(false);
              }}
              single={Boolean(sharingEvidence)}
              collectionTitle={t(language, "benefits.title")}
              collectionTitleArabic="فضائل الذكر"
              collectionTitleEnglish="Virtues of Remembrance"
              collectionSubtitle={
                sharingEvidence
                  ? sharingEvidence.kind === "quran"
                    ? benefitEvidenceCitation(sharingEvidence, language)
                    : [
                        "attribution" in sharingEvidence && sharingEvidence.attribution
                          ? localizeBenefitText(sharingEvidence.attribution, language)
                          : "",
                        localizeBenefitText(sharingEvidence.source, language),
                      ]
                        .filter(Boolean)
                        .join(" · ")
                  : t(language, `benefits.${activeSection}Heading`)
              }
              items={[]}
              shareItemsByLanguage={{
                ar: (sharingEvidence ? [sharingEvidence] : evidenceItems).map((ev) =>
                  benefitEvidenceToShareItem(ev, "ar"),
                ),
                en: (sharingEvidence ? [sharingEvidence] : evidenceItems).map((ev) =>
                  benefitEvidenceToShareItem(ev, "en"),
                ),
              }}
              shareUrl={sharingEvidence?.sourceUrl}
              initialScope={sharingEvidence ? "current" : "all"}
              initialFormat={sharingEvidence ? "square" : "story"}
              contentAlignment={sharingEvidence ? "center" : "start"}
              language={language}
            />
          </Suspense>
        )}
      </div>
    </ScreenContainer>
  );
}
