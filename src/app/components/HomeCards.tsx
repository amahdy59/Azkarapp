import { reminderText } from "../i18n/reminderReadings";
import type { QuickRoutineShare } from "../hooks/useQuickRoutineShare";
import { lazy, Suspense, useState, type ComponentProps } from "react";
import { reminderToShareItem } from "../share/reminderSharing";
import { ReminderReading } from "./ReminderReading";
import { progressFillStyle } from "./progressFillStyle";
import { t } from "../i18n";
import type { DailyEvidence } from "../dailyEvidence";
import type { AppLanguage, RoutineMode } from "../types";
import { formatNumerals } from "../formatting";
import { HomeCard } from "./HomeCard";
import { ProductImage } from "./ProductImage";
import { SegmentedControl } from "./SegmentedControl";
import "./home-routine-mode.css";
import {
  ArrowNext,
  Bookmark,
  BookOpen,
  Clock,
  Sparkles,
  Heart,
  Sun,
  MoonStar,
  Moon,
  RefreshCw,
  Mosque,
  Share2,
} from "./icons";
import { HadithWeakChainBadge } from "./HadithWeakChainBadge";
import { EvidenceSource } from "./EvidenceSource";

const ReminderShareModal = lazy(() =>
  import("./CollectionShareModal").then((module) => ({ default: module.CollectionShareModal })),
);

export type HomeSavedSource = "main" | "comprehensive" | "friday";

export interface HomeSavedCardItem {
  id: string;
  categoryLabel: string;
  displayText: string;
  source: HomeSavedSource;
}

export function PrayerRoutineCard({
  language,
  direction,
  categoryId,
  categoryName,
  description,
  mode,
  showModeSelector = true,
  onModeChange,
  completedCount,
  totalCount,
  estimatedMinutes,
  showEstimate = true,
  ctaLabel,
  quickShare,
  onOpen,
  onGlass = true,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  categoryId?: string;
  categoryName: string;
  description: string;
  mode: RoutineMode;
  showModeSelector?: boolean;
  onModeChange: (mode: RoutineMode) => void;
  completedCount: number;
  totalCount: number;
  estimatedMinutes: number;
  showEstimate?: boolean;
  ctaLabel: string;
  quickShare?: QuickRoutineShare;
  onOpen: () => void;
  onGlass?: boolean;
}) {
  const progressId = "home-routine-progress";
  const progress = totalCount > 0 ? Math.min(1, Math.max(0, completedCount / totalCount)) : 0;

  // Determine icon based on categoryId
  let CategoryIcon = Sparkles;
  if (categoryId === "morning") CategoryIcon = Sun;
  else if (categoryId === "evening") CategoryIcon = MoonStar;
  else if (categoryId === "sleep") CategoryIcon = Moon;

  return (
    <section
      aria-labelledby="current-zikr-heading"
      data-testid="home-routine-card"
      className="flex h-full min-w-0 flex-col justify-between transition-colors"
    >
      <HomeCard onGlass={onGlass} className="home-routine-surface flex-1 flex-col gap-5 text-start">
        {/* Header Row: "It is time for" + Mode Selector */}
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <div
            className={`flex items-center gap-2 text-sm font-bold ${onGlass ? "text-on-media-muted" : "text-muted-foreground"}`}
            dir="auto"
          >
            <span>{t(language, "home.timeFor")}</span>
            <CategoryIcon
              className={`size-5 ${onGlass ? "text-on-media-accent" : "text-primary"}`}
              aria-hidden="true"
            />
          </div>
          <div className="home-routine-mode">
            {showModeSelector && (
              <SegmentedControl
                value={mode}
                onChange={onModeChange}
                direction={direction}
                aria-label={t(language, "home.routineMode")}
                className={`flex items-center rounded-3xl border p-1 ${
                  onGlass ? "border-white/20 home-glass-inset" : "border-border bg-muted"
                }`}
                itemClassName={(selected) =>
                  `flex min-h-11 flex-1 items-center justify-center rounded-2xl px-4 text-xs font-bold transition-[color,background-color,border-color,box-shadow,opacity,transform] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                    selected
                      ? "bg-primary text-primary-foreground"
                      : onGlass
                        ? "text-on-media-muted hover:bg-on-media-surface/60 hover:text-on-media"
                        : "text-muted-foreground hover:bg-card hover:text-foreground"
                  }`
                }
                options={[
                  { value: "complete", label: t(language, "home.routineComplete") },
                  { value: "core", label: t(language, "home.routineAbbreviated") },
                ]}
              />
            )}
          </div>
        </div>

        {/* Titles */}
        <div className="home-routine-title flex w-full flex-col items-start gap-3 px-1 mt-2">
          <h2
            id="current-zikr-heading"
            className={`block max-w-full truncate whitespace-nowrap text-3xl font-black tracking-tight leading-tight md:text-4xl ${
              onGlass ? "text-on-media-accent drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" : "text-primary"
            }`}
            dir="auto"
            style={{ lineHeight: "1.25" }}
          >
            {categoryName}
          </h2>
          <p
            className={`max-w-[52ch] text-sm font-semibold leading-7 ${onGlass ? "text-on-media-muted" : "text-muted-foreground"}`}
            dir="auto"
          >
            {description}
          </p>
        </div>

        <div className="flex-1" />

        {/* Progress & CTA */}
        {totalCount > 0 && (
          <div className="home-routine-progress flex w-full flex-col gap-3 mt-4">
            <div
              id={progressId}
              className={`flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm font-bold ${onGlass ? "text-on-media" : "text-foreground"}`}
              dir="auto"
            >
              {showEstimate ? (
                <span
                  className={`flex items-center gap-1.5 ${onGlass ? "text-on-media-muted" : "text-muted-foreground"}`}
                >
                  <Clock
                    className={`size-[16px] ${onGlass ? "text-on-media-accent" : "text-primary"}`}
                    aria-hidden="true"
                  />
                  {t(language, "home.estimatedMinutes", {
                    count: formatNumerals(estimatedMinutes, language),
                  })}
                </span>
              ) : (
                <span />
              )}
              <span>
                {formatNumerals(completedCount, language)} {t(language, "home.ofSeparator")}{" "}
                {formatNumerals(totalCount, language)}
              </span>
            </div>

            <div
              className={`h-2.5 w-full overflow-hidden rounded-full shadow-inner ${onGlass ? "bg-white/15" : "bg-muted"}`}
              role="progressbar"
              aria-valuenow={completedCount}
              aria-valuemin={0}
              aria-valuemax={totalCount}
              aria-labelledby={progressId}
            >
              <div
                className="progress-fill-transform h-full rounded-full bg-primary"
                style={progressFillStyle(progress)}
              />
            </div>
          </div>
        )}

        <div className="home-routine-actions mt-3 flex w-full items-stretch gap-3">
          <button
            type="button"
            data-testid="home-primary-cta"
            aria-describedby={progressId}
            onClick={onOpen}
            className="surface-control-finish group flex min-h-[52px] min-w-0 flex-1 items-center justify-center gap-2.5 rounded-2xl bg-primary px-4 text-title font-bold text-primary-foreground shadow-raised transition-transform hover:brightness-95 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <span className="min-w-0 truncate" title={ctaLabel}>
              {ctaLabel}
            </span>
            <ArrowNext size={20} className="control-cue shrink-0" aria-hidden="true" />
          </button>
          {quickShare?.available && (
            <div className="flex shrink-0 items-stretch gap-2">
              <button
                type="button"
                data-testid="home-quick-share"
                disabled={quickShare.busy}
                aria-busy={quickShare.busy || undefined}
                aria-label={quickShare.label}
                title={quickShare.label}
                onPointerEnter={quickShare.prepare}
                onPointerDown={quickShare.prepare}
                onFocus={quickShare.prepare}
                onClick={quickShare.share}
                className={`home-icon-action inline-flex min-h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl border border-current/30 ${onGlass ? "bg-on-media-surface/40 text-on-media-accent hover:bg-on-media-surface/60" : "bg-card text-foreground hover:bg-muted"} focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50`}
              >
                <Share2 size={20} className="control-cue home-action-cue" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
        {quickShare?.message && (
          <p className="text-label" role={quickShare.error ? "alert" : "status"}>
            {quickShare.message}
          </p>
        )}
      </HomeCard>
    </section>
  );
}

function SavedSourceIcon({ source }: { source: HomeSavedSource }) {
  if (source === "friday") return <BookOpen size={18} aria-hidden="true" />;
  if (source === "comprehensive") return <Sparkles size={18} aria-hidden="true" />;
  return <Bookmark size={18} className="fill-current" aria-hidden="true" />;
}

function savedSourceLabel(language: AppLanguage, source: HomeSavedSource) {
  if (source === "friday") return t(language, "home.savedSourceFriday");
  if (source === "comprehensive") return t(language, "home.savedSourceComprehensive");
  return t(language, "home.savedSourceMain");
}

export function SavedZikrCard({
  language,
  direction,
  count,
  items,
  loadingId,
  errorId,
  onOpenItem,
  onOpenLibrary,
  onGlass = false,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  count: number;
  items: HomeSavedCardItem[];
  loadingId: string | null;
  errorId: string | null;
  onOpenItem: (id: string) => void;
  onOpenLibrary?: () => void;
  onGlass?: boolean;
}) {
  return (
    <HomeCard
      as="section"
      elevation="flat"
      onGlass={onGlass}
      aria-labelledby="home-saved-heading"
      dir={direction}
      className="flex h-full flex-col"
      data-testid="home-saved-section"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="text-start">
          <p className="text-xs font-black uppercase tracking-wide text-primary">{t(language, "home.savedEyebrow")}</p>
          <h3 id="home-saved-heading" className="mt-1 text-lg font-black text-foreground">
            {t(language, "home.savedTitle")}
          </h3>
        </div>
        <span className="flex min-h-11 min-w-11 items-center justify-center rounded-2xl bg-primary/10 px-3 text-sm font-black text-primary">
          <span aria-hidden="true">{formatNumerals(count, language)}</span>
          <span className="sr-only">{t(language, "home.savedCount", { count: formatNumerals(count, language) })}</span>
        </span>
      </div>

      {items.length > 0 ? (
        <div className="mt-4 space-y-2.5">
          {items.map((item) => {
            const sourceLabel = savedSourceLabel(language, item.source);
            const isLoading = loadingId === item.id;
            const spokenExcerpt =
              item.displayText.length > 72 ? `${item.displayText.slice(0, 72).trimEnd()}…` : item.displayText;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => onOpenItem(item.id)}
                  disabled={isLoading}
                  aria-busy={isLoading || undefined}
                  aria-label={t(language, "home.openSavedItem", {
                    source: sourceLabel,
                    category: item.categoryLabel,
                    text: spokenExcerpt,
                  })}
                  data-card-action
                  className="card-hover-surface interactive-elem flex min-h-14 w-full items-center gap-3 rounded-2xl bg-muted/35 px-3 py-2.5 text-start transition-colors hover:bg-muted/65 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-wait disabled:opacity-70"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <SavedSourceIcon source={item.source} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-micro font-bold text-primary">
                      <span>{item.categoryLabel}</span>
                      <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-micro">{sourceLabel}</span>
                    </span>
                    <span
                      className={`mt-0.5 block truncate text-sm font-bold text-foreground ${
                        language === "ar" ? "zikr-text" : ""
                      }`}
                      dir="auto"
                      lang={language === "ar" ? "ar" : undefined}
                    >
                      {item.displayText}
                    </span>
                  </span>
                  <ArrowNext size={17} />
                </button>
                {isLoading && (
                  <p role="status" className="mt-1 px-2 text-xs font-semibold text-muted-foreground">
                    {t(language, "home.savedLoading")}
                  </p>
                )}
                {errorId === item.id && (
                  <p role="alert" className="mt-1 px-2 text-xs font-semibold text-destructive">
                    {t(language, "home.savedError")}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 flex min-h-[5.5rem] items-center gap-3 rounded-2xl border-2 border-dashed border-border/60 bg-muted/20 px-4 py-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted/40 text-muted-foreground">
            <Heart size={20} />
          </div>
          <p className="text-start text-sm font-bold leading-snug text-muted-foreground">
            {t(language, "home.savedEmpty")}
          </p>
        </div>
      )}

      {onOpenLibrary && (
        <button
          type="button"
          onClick={onOpenLibrary}
          className="mt-auto flex min-h-11 w-full items-center justify-center rounded-2xl border border-primary/35 bg-primary/10 px-4 py-3 text-sm font-black text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {count > 0
            ? t(language, "home.openSavedCount", { count: formatNumerals(count, language) })
            : t(language, "home.browseAzkar")}
        </button>
      )}
    </HomeCard>
  );
}

export function FridayHomeCard({
  language,
  direction,
  expanded,
  status,
  onOpen,
  onGlass = false,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  expanded: boolean;
  status: "start" | "continue" | "review";
  onOpen?: () => void;
  onGlass?: boolean;
}) {
  const actionLabel = t(language, `home.friday${status[0]!.toUpperCase()}${status.slice(1)}`);

  if (!expanded) {
    return (
      <HomeCard
        as="section"
        onGlass={onGlass}
        data-testid="home-friday-card"
        dir={direction}
        aria-labelledby="friday-card-heading"
        elevation="raised"
        padding="md"
        className="flex flex-col gap-4 sm:flex-row sm:items-center"
      >
        <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-primary/10 text-primary">
          <Mosque size={28} aria-hidden="true" />
          <ProductImage name="mosque_prophet" loading="eager" sizes="64px" className="h-full w-full object-cover" />
        </span>
        <div className="min-w-0 flex-1 text-start">
          <h3
            id="friday-card-heading"
            className={`text-lg font-black ${onGlass ? "text-on-media" : "text-foreground"}`}
          >
            {t(language, "friday.title")}
          </h3>
          <p
            className={`mt-1 max-w-[65ch] text-sm font-medium leading-6 ${onGlass ? "text-on-media-muted" : "text-muted-foreground"}`}
          >
            {t(language, "home.fridayCompactBody")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          {onOpen && (
            <button
              type="button"
              onClick={onOpen}
              className="flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-sm font-black text-primary-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              {actionLabel}
              <ArrowNext />
            </button>
          )}
        </div>
      </HomeCard>
    );
  }

  return (
    <HomeCard
      as="section"
      onGlass={onGlass}
      padding="none"
      data-testid="home-friday-card"
      dir={direction}
      aria-labelledby="friday-card-heading"
      elevation="raised"
      className="overflow-hidden"
    >
      <div className="grid gap-5 p-5 sm:p-6 xl:grid-cols-[14rem_minmax(0,1fr)_19rem] xl:items-center">
        <div className="relative flex h-44 w-full items-center justify-center self-center overflow-hidden rounded-2xl border border-primary/20 bg-primary/10 text-primary sm:h-52 xl:h-48">
          <Mosque size={52} aria-hidden="true" />
          <ProductImage
            name="mosque_prophet"
            loading="eager"
            sizes="(min-width: 1280px) 224px, calc(100vw - 64px)"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 text-start">
          <p
            className={`text-xs font-black uppercase tracking-wide ${onGlass ? "text-on-media-accent" : "text-primary"}`}
          >
            {t(language, "home.fridayWindowLabel")}
          </p>
          <h3
            id="friday-card-heading"
            className={`mt-1 text-xl font-black md:text-2xl ${onGlass ? "text-on-media" : "text-foreground"}`}
            dir="auto"
          >
            {t(language, "home.kahfMerit")}
          </h3>
          <p
            className={`mt-3 max-w-[62ch] text-sm font-medium leading-7 ${onGlass ? "text-on-media-muted" : "text-muted-foreground"}`}
            dir="auto"
          >
            {t(language, "friday.kahfHadith")}
          </p>
          {onOpen && (
            <button
              type="button"
              onClick={onOpen}
              className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-subtitle font-black text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring sm:w-fit"
            >
              {actionLabel}
              <ArrowNext />
            </button>
          )}
        </div>

        <HomeCard.SubSurface onGlass={onGlass} className="hidden w-full p-4 text-start md:block">
          <div>
            <h4 className={`text-sm font-black ${onGlass ? "text-on-media" : "text-foreground"}`}>
              {t(language, "home.fridayVirtues")}
            </h4>
            <ul
              className={`mt-3 flex list-disc flex-col gap-2 ps-5 text-xs font-semibold leading-5 ${
                onGlass ? "text-on-media/90" : "text-foreground"
              }`}
            >
              <li>{t(language, "home.fridayVirtueFajr")}</li>
              <li>{t(language, "home.fridayVirtueEarly")}</li>
              <li>{t(language, "home.fridayVirtueDua")}</li>
            </ul>
          </div>
        </HomeCard.SubSurface>
      </div>
    </HomeCard>
  );
}

/**
 * One reviewed narration a day, with its grading and what the practice is for.
 *
 * The evidence already existed on every zikr and was only reachable by opening
 * one and then its reference sheet. The grading is not decoration here: a card
 * that showed a narration without saying who recorded and graded it would be
 * the only place in the app making a claim it could not support, so
 * {@link getDailyEvidence} will not return an entry that lacks one.
 */
function DailyEvidenceCardContent({
  language,
  direction,
  evidence: incomingEvidence,
  onRefresh,
  onGlass = false,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  evidence: DailyEvidence;
  onRefresh?: () => void;
  /**
   * Rendered over the hero photograph rather than on the page ground.
   *
   * Two things change together and must not drift apart: the surface becomes
   * `hero-glass`, which already carries the blur, the wash and the opaque
   * fallback for a reader who has asked for less transparency; and the text
   * moves to the `on-media` tokens, which are light in every theme because
   * the ground is a photograph rather than a theme colour. Glass without the
   * second half is the version that fails contrast.
   */
  onGlass?: boolean;
}) {
  const [readingEvidence, setReadingEvidence] = useState<DailyEvidence | null>(null);
  const [focusedEvidence, setFocusedEvidence] = useState<DailyEvidence | null>(null);
  const [sharingEvidence, setSharingEvidence] = useState<DailyEvidence | null>(null);
  const [refreshSequence, setRefreshSequence] = useState(0);
  const evidence = sharingEvidence ?? readingEvidence ?? focusedEvidence ?? incomingEvidence;
  const reminderLabel = reminderText(language, "home.dailyEvidence");
  const hasSpecificTitle = Boolean(evidence.title && evidence.title !== reminderLabel);
  return (
    <HomeCard
      as="section"
      onGlass={onGlass}
      elevation="raised"
      aria-labelledby="home-evidence-heading"
      aria-describedby={hasSpecificTitle ? "home-evidence-label" : undefined}
      data-testid="home-daily-evidence"
      data-evidence-id={evidence.evidenceId}
      dir={direction}
      className="home-glass-reading flex min-h-0 min-w-0 w-full flex-col gap-3 [overflow-wrap:anywhere]"
      onFocusCapture={() => setFocusedEvidence(evidence)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusedEvidence(null);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 basis-40 flex-wrap items-center gap-2">
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
              onGlass
                ? "border border-white/20 bg-on-media-surface/60 text-on-media-accent"
                : "bg-primary/10 text-primary"
            }`}
            aria-hidden="true"
          >
            <BookOpen size={18} />
          </span>
          <div className="min-w-0 flex-1 basis-32">
            {hasSpecificTitle && (
              <p
                id="home-evidence-label"
                data-testid="daily-evidence-label"
                className={`text-xs font-semibold ${onGlass ? "text-on-media-muted" : "text-muted-foreground"}`}
              >
                {reminderLabel}
              </p>
            )}
            <h2
              id="home-evidence-heading"
              className={`min-w-0 text-subtitle font-bold ${onGlass ? "text-on-media" : "text-foreground"}`}
            >
              {evidence.title || reminderLabel}
            </h2>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              setSharingEvidence(evidence);
            }}
            aria-label={reminderText(language, "home.shareEvidence")}
            title={reminderText(language, "home.shareEvidence")}
            data-testid="daily-evidence-share"
            aria-haspopup="dialog"
            aria-expanded={Boolean(sharingEvidence)}
            className={`home-icon-action ui-icon-button -my-1.5 flex size-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring motion-reduce:transition-none ${onGlass ? "text-on-media-accent hover:text-on-media" : "text-primary hover:text-foreground"}`}
          >
            <Share2 size={16} className="control-cue home-action-cue" aria-hidden="true" />
          </button>
          {onRefresh && (
            <button
              type="button"
              onClick={() => {
                setReadingEvidence(null);
                setFocusedEvidence(null);
                onRefresh();
                setRefreshSequence((sequence) => sequence + 1);
              }}
              aria-label={reminderText(language, "home.nextDailyEvidence")}
              title={reminderText(language, "home.nextDailyEvidence")}
              data-testid="daily-evidence-refresh"
              className={`home-icon-action ui-icon-button -my-1.5 -me-1.5 flex size-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring motion-reduce:transition-none ${
                onGlass ? "text-on-media-muted hover:text-on-media" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <RefreshCw
                key={refreshSequence}
                size={16}
                className={`control-cue ${refreshSequence > 0 ? "home-refresh-feedback" : ""}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {/* The narration leads, in the reader's language where one was reviewed.
          This card had been showing the Arabic to an English reader under an
          English heading — the reference sheet's own defect, one screen over.
          `lang` and `dir` follow the text that is actually rendered, and the
          Arabic face is only applied when the text is Arabic. */}

      {evidence.excerpt || evidence.reportedAction || evidence.companionReport ? (
        <p className={`text-xs font-semibold ${onGlass ? "text-on-media-muted" : "text-muted-foreground"}`}>
          {reminderText(
            language,
            evidence.companionReport
              ? "home.companionReport"
              : evidence.reportedAction
                ? "home.reportedPropheticAction"
                : "home.hadithExcerpt",
          )}
        </p>
      ) : null}
      <ReminderReading
        key={`${evidence.evidenceId ?? evidence.zikrId ?? evidence.canonicalKey ?? evidence.hadith}|${language}`}
        evidence={evidence}
        language={language}
        onGlass={onGlass}
        onReadingChange={(reading) => setReadingEvidence(reading ? evidence : null)}
      />

      <footer
        className={`flex items-center justify-between gap-2 border-t pt-3 ${
          onGlass ? "border-white/20" : "border-border/40"
        }`}
      >
        <span
          className={`text-xs font-semibold ${onGlass ? "text-on-media-accent" : "text-primary/90"}`}
          dir="auto"
          data-testid="daily-evidence-grading"
        >
          {evidence.authenticity}
        </span>
        {evidence.authenticityLevel === "weak" && <HadithWeakChainBadge language={language} />}
        {evidence.sourceUrl && (
          <EvidenceSource
            language={language}
            testId="daily-evidence-source"
            label={reminderText(language, "home.viewEvidenceSource")}
            className={`ms-auto ${onGlass ? "text-on-media-accent" : "text-primary"}`}
            details={{
              title: evidence.title || reminderLabel,
              quotation: evidence.hadith,
              reference: evidence.sourceReference ?? "",
              grade: evidence.authenticity,
              context: evidence.meaning ?? evidence.benefit,
              sourceUrl: evidence.sourceUrl,
              textLanguage: evidence.hadithInArabic ? "ar" : "en",
            }}
          />
        )}
        {!evidence.sourceUrl && evidence.sourceReference && (
          <span className={`text-xs ${onGlass ? "text-on-media-muted" : "text-muted-foreground"}`} dir="auto">
            {evidence.sourceReference}
          </span>
        )}
      </footer>
      {sharingEvidence && (
        <Suspense
          fallback={
            <p role="status" className="sr-only">
              {t(language, "common.loading")}
            </p>
          }
        >
          <ReminderShareModal
            open
            onClose={() => setSharingEvidence(null)}
            items={[]}
            single
            language={language}
            collectionTitle={sharingEvidence.title ?? reminderText(language, "home.dailyEvidence")}
            dialogTitle={reminderText(language, "home.shareEvidence")}
            shareItems={[reminderToShareItem(sharingEvidence, language)]}
            shareUrl={sharingEvidence.sourceUrl}
            initialFormat={
              !reminderToShareItem(sharingEvidence, language).reminder && sharingEvidence.hadith.length <= 280
                ? "portrait"
                : "story"
            }
          />
        </Suspense>
      )}
    </HomeCard>
  );
}

export function DailyEvidenceCard(props: ComponentProps<typeof DailyEvidenceCardContent>) {
  return <DailyEvidenceCardContent key={props.language} {...props} />;
}
