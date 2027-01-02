import "./mushaf-reader-options.css";
import "./mushaf-tajweed.css";
import { useId, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { AppLanguage, MushafPageTheme, MushafToolbarSide, TajweedRuleGroupId } from "../types";
import { tajweedRenderedColor } from "../content/tajweedPagePresentation";
import {
  countPageGroups,
  resolveExplanationLanguage,
  TAJWEED_RULE_GUIDE,
  type TajweedPageWordInfo,
} from "../content/tajweedRuleGuide";
import { formatNumerals } from "../formatting";
import { tajweedGuideText, type TajweedGuideCopyKey } from "../i18n/tajweedGuide";
import { t } from "../i18n";
import { QURAN_TEXT_STYLE } from "../quranTypography";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { ResponsiveSheet, SheetHeader, SidePanel } from "./ResponsiveSheet";
import { TajweedOccurrenceBar, TajweedSwatch } from "./TajweedOccurrenceBar";
import { Check, ChevronDown, ChevronUp, Play } from "./icons";

export interface MushafTajweedGuideProps {
  open: boolean;
  onClose: () => void;
  language: AppLanguage;
  explanationLanguage: "app" | AppLanguage;
  direction: "ltr" | "rtl";
  theme: MushafPageTheme;
  toolbarSide: MushafToolbarSide;
  panelInset?: number;
  tajweedEnabled: boolean;
  focusedRules: readonly TajweedRuleGroupId[];
  onToggleFocusRule: (groupId: TajweedRuleGroupId) => void;
  onClearFocusedRules: () => void;
  pageWords: readonly TajweedPageWordInfo[];
  occurrenceCount: number;
  occurrenceIndex: number;
  onStepOccurrence: (delta: -1 | 1) => void;
  canPlayExample?: (surahNumber: number, verseKey: string) => boolean;
  onPlayExample?: (surahNumber: number, verseKey: string) => void;
}

export function MushafTajweedGuide({
  open,
  onClose,
  language,
  explanationLanguage,
  direction,
  theme,
  toolbarSide,
  panelInset = 0,
  tajweedEnabled,
  focusedRules,
  onToggleFocusRule,
  onClearFocusedRules,
  pageWords,
  occurrenceCount,
  occurrenceIndex,
  onStepOccurrence,
  canPlayExample,
  onPlayExample,
}: MushafTajweedGuideProps) {
  const id = useId();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [tab, setTab] = useState<"all" | "page">("all");
  const [expanded, setExpanded] = useState<Partial<Record<TajweedRuleGroupId, boolean>>>({});
  const tx = (k: TajweedGuideCopyKey, p?: Record<string, string | number>) => tajweedGuideText(language, k, p);

  const isAr = resolveExplanationLanguage(explanationLanguage, language) === "ar";
  const pick = (ar: string, en: string) => (isAr ? ar : en);
  const copyDir = isAr ? "rtl" : "ltr";
  const pageCounts = useMemo(() => countPageGroups(pageWords), [pageWords]);

  const entries = useMemo(
    () =>
      tab === "all"
        ? TAJWEED_RULE_GUIDE
        : tajweedEnabled
          ? TAJWEED_RULE_GUIDE.filter((e) => (pageCounts.get(e.groupId) ?? 0) > 0)
          : [],
    [tab, tajweedEnabled, pageCounts],
  );

  const title = tx("guideTitle");
  const surfaceClass = `theme-${theme} mushaf-protected-overlay mushaf-tajweed-guide-surface`;

  const content = (
    <div className="mushaf-options-frame" dir={direction} data-dropdown-surface="">
      <SheetHeader
        className="mushaf-settings-header"
        title={title}
        onClose={onClose}
        language={language}
        direction={direction}
      />
      <div className="mushaf-options-tabs mushaf-tajweed-tabs" role="tablist" aria-label={title} dir={direction}>
        {(
          [
            ["all", "guideAllTab"],
            ["page", "guidePageTab"],
          ] as const
        ).map(([key, lk]) => (
          <button
            key={key}
            id={`${id}-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={tab === key}
            aria-controls={`${id}-tabpanel`}
            tabIndex={tab === key ? 0 : -1}
            onClick={() => setTab(key)}
            onKeyDown={(e) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
              e.preventDefault();
              const next = e.key === "Home" ? "all" : e.key === "End" ? "page" : key === "all" ? "page" : "all";
              setTab(next);
              document.getElementById(`${id}-tab-${next}`)?.focus();
            }}
            data-testid={`tajweed-guide-tab-${key}`}
          >
            {tx(lk)}
          </button>
        ))}
      </div>

      {focusedRules.length > 0 && (
        <TajweedOccurrenceBar
          language={language}
          direction={direction}
          occurrenceCount={occurrenceCount}
          occurrenceIndex={occurrenceIndex}
          onStepOccurrence={onStepOccurrence}
          onClear={onClearFocusedRules}
          role="region"
          className="mx-4 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted px-3 py-2"
          barTestId="tajweed-guide-occurrence-bar"
          prevTestId="tajweed-occurrence-prev"
          nextTestId="tajweed-occurrence-next"
        />
      )}

      <div id={`${id}-tabpanel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} className="mushaf-options-body">
        {entries.length === 0 ? (
          <p className="mushaf-options-hint" data-testid="tajweed-guide-empty">
            {tx("guidePageEmpty")}
          </p>
        ) : (
          entries.map((e) => {
            const swatch = tajweedRenderedColor(e.groupId, theme);
            const focused = focusedRules.includes(e.groupId);
            const openCard = Boolean(expanded[e.groupId]);
            const count = pageCounts.get(e.groupId) ?? 0;
            return (
              <article
                key={e.groupId}
                className="mushaf-tajweed-card text-xs"
                data-focused={focused ? "true" : undefined}
                data-testid={`tajweed-guide-rule-${e.groupId}`}
                style={{ "--tj-rule-color": swatch } as CSSProperties}
              >
                <div className="flex items-start gap-2.5">
                  <TajweedSwatch
                    symbol={pick(e.symbolAr, e.symbolEn)}
                    color={swatch}
                    testId={`tajweed-swatch-${e.groupId}`}
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold">
                      {pick(e.nameAr, e.nameEn)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">{pick(e.nameEn, e.nameAr)}</span>
                    </h3>
                    <p className="text-muted-foreground" dir={copyDir}>
                      {pick(e.durationAr, e.durationEn)}
                      {tajweedEnabled && count > 0
                        ? ` · ${tx("guideOccurrencesCount", { count: formatNumerals(count, language) })}`
                        : ""}
                    </p>
                  </div>
                </div>

                <p dir={copyDir}>{pick(e.summaryAr, e.summaryEn)}</p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={focused}
                    onClick={() => onToggleFocusRule(e.groupId)}
                    data-testid={`tajweed-guide-focus-${e.groupId}`}
                    className="mushaf-tajweed-chip"
                    data-solid={focused ? "true" : undefined}
                  >
                    {focused && <Check size={14} aria-hidden="true" />}
                    {tx(focused ? "guideFocusedRule" : "guideFocusRule")}
                  </button>
                  <button
                    type="button"
                    aria-expanded={openCard}
                    onClick={() => setExpanded((p) => ({ ...p, [e.groupId]: !p[e.groupId] }))}
                    data-testid={`tajweed-guide-details-${e.groupId}`}
                    className="mushaf-tajweed-chip bg-card"
                  >
                    {tx(openCard ? "guideHideDetails" : "guideDetails")}
                    {openCard ? (
                      <ChevronUp size={14} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={14} aria-hidden="true" />
                    )}
                  </button>
                </div>

                {openCard && (
                  <div className="space-y-2 border-t pt-2" dir={copyDir}>
                    <p>
                      <b className="text-muted-foreground">{tx("guideHowToLabel")}: </b>
                      {pick(e.howToAr, e.howToEn)}
                    </p>
                    <div className="rounded-lg bg-muted p-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <b className="text-muted-foreground">
                          {tx("guideExampleLabel")} · <bdi>{formatNumerals(e.example.verseKey, language)}</bdi>
                        </b>
                        {onPlayExample && canPlayExample?.(e.example.surahNumber, e.example.verseKey) && (
                          <button
                            type="button"
                            onClick={() => onPlayExample(e.example.surahNumber, e.example.verseKey)}
                            className="mushaf-tajweed-chip bg-card"
                          >
                            <Play size={14} aria-hidden="true" />
                            {tx("guideListenExample")}
                          </button>
                        )}
                      </div>
                      <p className="text-base font-bold leading-loose" lang="ar" dir="rtl" style={QURAN_TEXT_STYLE}>
                        <span style={{ color: swatch }}>{e.example.wordAr}</span>{" "}
                        <span className="text-sm font-normal text-muted-foreground">({e.example.phraseAr})</span>
                      </p>
                      <p className="text-muted-foreground">{pick(e.example.noteAr, e.example.noteEn)}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );

  return isDesktop ? (
    <SidePanel
      open={open}
      onClose={onClose}
      title={title}
      direction={direction}
      side={toolbarSide === "right" ? "right" : "left"}
      inset={panelInset}
      testId="mushaf-tajweed-guide"
      className={surfaceClass}
    >
      {content}
    </SidePanel>
  ) : (
    <ResponsiveSheet
      open={open}
      onClose={onClose}
      title={title}
      language={language}
      direction={direction}
      protectedSurface
      testId="mushaf-tajweed-guide"
      showCloseButton={false}
      dialogClassName={surfaceClass}
      drawerClassName={surfaceClass}
      aria-label={t(language, "common.close")}
    >
      {content}
    </ResponsiveSheet>
  );
}
