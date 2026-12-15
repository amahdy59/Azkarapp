import "./overlay-surfaces.css";
import "../../styles/theme/wordPopover.css";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronUp, Play, X } from "./icons";
import { type QuranWordMeaning } from "../content/quranWordMeanings";
import type { StudyChapter, StudyRow } from "../content/tajweedStudy";
import { tajweedRenderedColor } from "../content/tajweedPagePresentation";
import {
  getTajweedGuideEntry,
  isNamedTajweedGroup,
  resolveExplanationLanguage,
  splitWordFocusRuns,
  studyRuleToGroupId,
} from "../content/tajweedRuleGuide";
import { tajweedText, tajweedPrinciple } from "../i18n/tajweed";
import { tajweedGuideText } from "../i18n/tajweedGuide";
import { getSurahShortName } from "../content/surahInfo";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import { QURAN_TEXT_STYLE } from "../quranTypography";
import type { AppLanguage, MushafPageTheme, TajweedExplanationLanguage, TajweedRuleGroupId } from "../types";
import { useSafeAreaCollisionPadding } from "../hooks/useSafeAreaCollisionPadding";
import { useOverlayPresence } from "../hooks/useOverlayPresence";
import { TajweedSwatch } from "./TajweedOccurrenceBar";

export interface TajweedWordPopoverData {
  verseKey: string;
  position: number;
  wordText: string;
  theme: MushafPageTheme;
  groups: number[];
  studyChapter?: StudyChapter;
  studyRow?: StudyRow;
  ayahWords?: readonly { position: number; text: string }[];
  showExplanations: boolean;
  explanationLanguage: TajweedExplanationLanguage;
  focusedRules: readonly TajweedRuleGroupId[];
  onHighlightSimilar?: (groupIds: TajweedRuleGroupId[], wordKey: string) => void;
  canPlayAudio?: boolean;
  onPlayAudio?: (verseKey: string, position: number) => void;
}

interface RuleChipItem {
  key: string;
  groupId: TajweedRuleGroupId | null;
  symbol: string;
  name: string;
  duration?: string;
  focus?: readonly [number, number];
  condition?: "stop" | "join" | "source";
  contextPositions?: number[];
  explanation?: string;
}

function buildRuleItems(tajweed: TajweedWordPopoverData, copyLang: AppLanguage): RuleChipItem[] {
  const isAr = copyLang === "ar";
  const items: RuleChipItem[] = [];
  const covered = new Set<number>();

  if (tajweed.studyRow && tajweed.studyChapter) {
    for (const [idx, rule] of tajweed.studyRow.rules.entries()) {
      const def = tajweed.studyChapter.definitions[rule.id];
      if (!def) continue;
      const gid = studyRuleToGroupId(rule.id);
      const guide = gid ? getTajweedGuideEntry(gid) : undefined;
      if (gid) covered.add(gid);
      items.push({
        key: `${rule.id}:${idx}`,
        groupId: gid,
        symbol: guide ? (isAr ? guide.symbolAr : guide.symbolEn) : "•",
        name: isAr ? def.ar : def.en,
        duration: guide ? (isAr ? guide.durationAr : guide.durationEn) : undefined,
        focus: rule.focus,
        condition: rule.condition,
        contextPositions: rule.context.map(([pos]) => pos),
        explanation: isAr
          ? def.explanationAr
          : rule.ayn
            ? tajweedText("en", "ayn")
            : tajweedText("en", tajweedPrinciple(rule.id)),
      });
    }
  }

  for (const gid of tajweed.groups) {
    if (!isNamedTajweedGroup(gid) || covered.has(gid)) continue;
    const guide = getTajweedGuideEntry(gid);
    if (!guide) continue;
    items.push({
      key: `group-${gid}`,
      groupId: gid,
      symbol: isAr ? guide.symbolAr : guide.symbolEn,
      name: isAr ? guide.nameAr : guide.nameEn,
      duration: isAr ? guide.durationAr : guide.durationEn,
      explanation: isAr ? `${guide.summaryAr} ${guide.howToAr}` : `${guide.summaryEn} ${guide.howToEn}`,
    });
  }

  return items;
}

/** Unified contextual popover for Quran word meanings and Tajweed learning notes. */
export function QuranWordPopover({
  meanings,
  tajweed,
  anchorEl,
  language,
  direction,
  onShowAll,
  onClose,
}: {
  meanings: QuranWordMeaning[] | null;
  tajweed?: TajweedWordPopoverData | null;
  anchorEl: HTMLElement | null;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  onShowAll?: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  const [activeTab, setActiveTab] = useState<"tajweed" | "meaning">("tajweed");
  const [selectedRuleIdx, setSelectedRuleIdx] = useState(0);
  const description = useId();
  const [fallback, setFallback] = useState<{ top: number; left: number; caret: number; above: boolean } | null>(null);
  const open = Boolean((meanings?.length || tajweed) && anchorEl);
  const present = useOverlayPresence(open);
  const wordIdentity = open ? (tajweed ? `${tajweed.verseKey}:${tajweed.position}` : (meanings?.[0]?.id ?? "")) : null;
  const [cached, setCached] = useState<{
    meanings: QuranWordMeaning[] | null;
    tajweed: TajweedWordPopoverData | null;
    anchor: HTMLElement | null;
    identity: string | null;
  }>({ meanings, tajweed: tajweed ?? null, anchor: anchorEl, identity: wordIdentity });
  if (open) {
    const wordChanged = cached.anchor !== anchorEl || cached.identity !== wordIdentity;
    if (wordChanged || cached.meanings !== meanings || cached.tajweed !== (tajweed ?? null)) {
      setCached({ meanings, tajweed: tajweed ?? null, anchor: anchorEl, identity: wordIdentity });
      if (wordChanged) {
        setActiveTab(tajweed ? "tajweed" : "meaning");
        setSelectedRuleIdx(0);
      }
    }
  }
  const { top: safeTop, right: safeRight, bottom: safeBottom, left: safeLeft } = useSafeAreaCollisionPadding();

  useLayoutEffect(() => {
    if (!open || !anchorEl || !ref.current) return;
    const measure = () => {
      if (!ref.current) return;
      const word = anchorEl.getBoundingClientRect();
      const box = { width: ref.current.offsetWidth, height: ref.current.offsetHeight };
      const content = contentRef.current;
      const maxHeight = Number.parseFloat(getComputedStyle(ref.current).maxBlockSize);
      setScrollable(
        Boolean(
          content &&
          (!Number.isFinite(maxHeight) || ref.current.offsetHeight >= maxHeight - 1) &&
          (ref.current.scrollHeight > ref.current.clientHeight + 1 || content.scrollHeight > content.clientHeight + 1),
        ),
      );
      const margin = 8;
      const above = word.bottom + margin + box.height > window.innerHeight - safeBottom;
      const wordCenter = word.left + word.width / 2;
      const left = Math.max(safeLeft, Math.min(wordCenter - box.width / 2, window.innerWidth - box.width - safeRight));
      setFallback({
        top: Math.max(
          safeTop,
          Math.min(
            above ? word.top - box.height - margin : word.bottom + margin,
            window.innerHeight - safeBottom - box.height,
          ),
        ),
        left,
        caret: wordCenter - left,
        above,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);
    if (contentRef.current) observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [open, anchorEl, meanings, tajweed, activeTab, selectedRuleIdx, safeTop, safeRight, safeBottom, safeLeft]);

  useEffect(() => {
    if (!present) {
      setFallback(null);
      setCached({ meanings: null, tajweed: null, anchor: null, identity: null });
    }
  }, [present]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event?: Event) => {
      const target = event?.target;
      if (target instanceof Node && (ref.current?.contains(target) || anchorEl?.contains(target))) return;
      if (target instanceof Element && target.closest(".mushaf-paper") && !target.closest("button, [role=button], a")) {
        event?.stopPropagation();
        event?.preventDefault();
      }
      onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        anchorEl?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", dismiss, { capture: true });
    document.addEventListener("keydown", onKey);
    let armed = false;
    const timer = window.setTimeout(() => (armed = true), 300);
    const onScroll = (event: Event) => {
      if (!(event.target instanceof Node && ref.current?.contains(event.target)) && armed) onClose();
    };
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerdown", dismiss, { capture: true });
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, [open, anchorEl, onClose]);

  const activeMeanings = open ? meanings : cached.meanings;
  const activeTajweed = open ? (tajweed ?? null) : cached.tajweed;
  const activeAnchor = open ? anchorEl : cached.anchor;
  if (!present || (!activeMeanings?.length && !activeTajweed)) return null;

  const hasBoth = Boolean(activeMeanings?.length && activeTajweed);
  const showingTajweed = Boolean(activeTajweed && (activeTab === "tajweed" || !activeMeanings?.length));
  const primaryMeaning = activeMeanings?.[0] ?? null;
  const extraMeanings = activeMeanings ? activeMeanings.length - 1 : 0;

  const explLang = activeTajweed ? resolveExplanationLanguage(activeTajweed.explanationLanguage, language) : language;
  const rules = activeTajweed ? buildRuleItems(activeTajweed, explLang) : [];
  const activeRule = rules[Math.min(selectedRuleIdx, Math.max(0, rules.length - 1))] ?? null;

  const headingWord = activeTajweed?.wordText ?? primaryMeaning?.word ?? "";
  const [surahStr, ayahStr] = (activeTajweed?.verseKey ?? "").split(":");
  const surahNum = Number(surahStr);
  const ayahNum = Number(ayahStr) || primaryMeaning?.ayahNumber || 1;
  const surahShort = surahNum >= 1 ? getSurahShortName(surahNum, language) : "";
  const ayahLabel = t(language, "reader.ayahLabel", { ayah: formatNumerals(ayahNum, language) });

  const focusGroupIds = [...new Set(rules.map((r) => r.groupId).filter((g): g is TajweedRuleGroupId => g !== null))];
  const allHighlighted =
    focusGroupIds.length > 0 && focusGroupIds.every((g) => activeTajweed?.focusedRules.includes(g));

  const contextWords = (() => {
    if (!activeTajweed?.ayahWords || !activeRule?.contextPositions?.length) return null;
    const min = Math.min(...activeRule.contextPositions, activeTajweed.position);
    const max = Math.max(...activeRule.contextPositions, activeTajweed.position);
    return min === max
      ? null
      : activeTajweed.ayahWords
          .filter((w) => w.position >= min && w.position <= max)
          .sort((a, b) => a.position - b.position);
  })();

  const wordRuns =
    showingTajweed && activeRule?.focus
      ? splitWordFocusRuns(headingWord, activeRule.focus)
      : [{ text: headingWord, hit: false }];

  const themeClass =
    activeAnchor
      ?.closest(".theme-light, .theme-midnight, .theme-dark, .theme-oled")
      ?.className.split(/\s+/)
      .filter((name) => /^theme-(light|midnight|dark|oled)$/.test(name))
      .join(" ") ?? "";

  const headerAria = showingTajweed
    ? tajweedGuideText(language, "popoverHeaderLabel")
    : t(language, "reader.wordMeaningLabel");
  const conditionBadge =
    activeRule?.condition === "stop" || activeRule?.condition === "join"
      ? tajweedText(language, activeRule.condition)
      : null;

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      data-overlay-surface="contextual"
      data-state={open ? "open" : "closed"}
      data-dropdown-surface=""
      data-has-tajweed={activeTajweed ? "true" : undefined}
      {...(open ? {} : { inert: "" })}
      aria-describedby={description}
      aria-label={`${headerAria}: ${headingWord}`}
      dir={direction}
      data-testid="quran-word-popover"
      data-prevent-count="true"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => {
        e.stopPropagation();
        if (!activeTajweed && e.target instanceof Element && !e.target.closest("button")) onClose();
      }}
      data-above={fallback?.above ? "true" : undefined}
      data-scrollable={scrollable}
      className={`quran-word-popover ${themeClass}`}
      style={
        fallback
          ? ({
              top: `${fallback.top}px`,
              left: `${fallback.left}px`,
              "--caret-x": `${fallback.caret}px`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <div className="quran-word-popover-heading" dir="rtl">
        <div className="quran-word-popover-reference">
          <span
            className="quran-word-popover-word"
            lang="ar"
            dir="rtl"
            style={showingTajweed ? QURAN_TEXT_STYLE : undefined}
            data-testid="quran-word-popover-word"
          >
            {wordRuns.map((r, i) =>
              r.hit ? (
                <mark key={i} className="quran-word-popover-focus-mark">
                  {r.text}
                </mark>
              ) : (
                <span key={i}>{r.text}</span>
              ),
            )}
          </span>
          <bdi className="quran-word-popover-ayah" data-testid="quran-word-popover-ref">
            {surahShort ? `${surahShort} · ${ayahLabel}` : ayahLabel}
          </bdi>
        </div>
        <button
          type="button"
          onClick={() => {
            onClose();
            anchorEl?.focus({ preventScroll: true });
          }}
          aria-label={
            showingTajweed ? tajweedGuideText(language, "popoverClose") : t(language, "reader.closeWordMeaning")
          }
          data-testid="quran-word-popover-dismiss"
          className="quran-word-popover-close"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div
        ref={contentRef}
        className="quran-word-popover-content"
        tabIndex={scrollable ? 0 : undefined}
        role={scrollable ? "region" : undefined}
        aria-label={scrollable ? headerAria : undefined}
      >
        {hasBoth && (
          <div className="mushaf-options-segments quran-word-popover-tabs" role="tablist" dir={direction}>
            {(
              [
                ["tajweed", "popoverTajweedTab", showingTajweed],
                ["meaning", "popoverMeaningsTab", !showingTajweed],
              ] as const
            ).map(([k, lk, sel]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={sel}
                onClick={() => setActiveTab(k)}
                data-testid={`word-popover-tab-${k}`}
              >
                {tajweedGuideText(language, lk)}
              </button>
            ))}
          </div>
        )}

        {showingTajweed && activeTajweed ? (
          <div
            id={description}
            className="space-y-2 pt-1 text-xs"
            dir={explLang === "ar" ? "rtl" : "ltr"}
            data-testid="tajweed-popover-body"
          >
            {rules.length > 0 ? (
              <div className="flex flex-wrap gap-1.5" role={rules.length > 1 ? "tablist" : undefined}>
                {rules.map((rule, idx) => {
                  const sel = idx === Math.min(selectedRuleIdx, rules.length - 1);
                  return (
                    <button
                      key={rule.key}
                      type="button"
                      role={rules.length > 1 ? "tab" : undefined}
                      aria-selected={rules.length > 1 ? sel : undefined}
                      onClick={() => setSelectedRuleIdx(idx)}
                      data-testid={`tajweed-popover-rule-${idx}`}
                      className="mushaf-tajweed-chip"
                      data-active={sel ? "true" : undefined}
                    >
                      <TajweedSwatch
                        symbol={rule.symbol}
                        color={rule.groupId ? tajweedRenderedColor(rule.groupId, activeTajweed.theme) : undefined}
                      />
                      {rule.name}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">{tajweedGuideText(language, "popoverNoStudyDetail")}</p>
            )}

            {activeRule && (
              <>
                {(activeRule.duration || conditionBadge) && (
                  <div className="flex flex-wrap gap-1.5 text-micro font-semibold text-muted-foreground">
                    {activeRule.duration && (
                      <span className="rounded-md bg-muted px-2 py-0.5">{activeRule.duration}</span>
                    )}
                    {conditionBadge && <span className="rounded-md border px-2 py-0.5">{conditionBadge}</span>}
                  </div>
                )}

                {contextWords && (
                  <p
                    className="rounded-lg bg-muted px-2.5 py-1.5 text-sm leading-loose"
                    lang="ar"
                    dir="rtl"
                    style={QURAN_TEXT_STYLE}
                  >
                    {contextWords.map((cw) => (
                      <span
                        key={cw.position}
                        className={cw.position === activeTajweed.position ? "font-bold text-primary" : "me-1"}
                      >
                        {cw.text}{" "}
                      </span>
                    ))}
                  </p>
                )}

                {activeTajweed.showExplanations && activeRule.explanation && (
                  <p className="leading-relaxed">{activeRule.explanation}</p>
                )}
              </>
            )}

            <div className="flex flex-wrap gap-1.5">
              {activeTajweed.canPlayAudio && activeTajweed.onPlayAudio && (
                <button
                  type="button"
                  onClick={() => activeTajweed.onPlayAudio?.(activeTajweed.verseKey, activeTajweed.position)}
                  data-testid="tajweed-popover-play"
                  className="mushaf-tajweed-chip"
                >
                  <Play size={14} aria-hidden="true" />
                  {tajweedGuideText(language, "popoverPlayAyah")}
                </button>
              )}
              {focusGroupIds.length > 0 && activeTajweed.onHighlightSimilar && (
                <button
                  type="button"
                  aria-pressed={allHighlighted}
                  onClick={() =>
                    activeTajweed.onHighlightSimilar?.(
                      focusGroupIds,
                      `${activeTajweed.verseKey}:${activeTajweed.position}`,
                    )
                  }
                  data-testid="tajweed-popover-highlight"
                  className="mushaf-tajweed-chip"
                  data-solid={allHighlighted ? "true" : undefined}
                >
                  {tajweedGuideText(language, "popoverHighlightSimilar")}
                </button>
              )}
            </div>
          </div>
        ) : primaryMeaning ? (
          <>
            <p id={description} className="quran-word-popover-explanation" lang="ar" dir="rtl">
              {primaryMeaning.explanationArabic}
            </p>
            {onShowAll && (
              <button
                type="button"
                onClick={onShowAll}
                data-testid="quran-word-popover-all"
                className="quran-word-popover-all"
              >
                {extraMeanings > 0
                  ? t(language, "reader.wordMeaningMore", { count: formatNumerals(extraMeanings, language) })
                  : t(language, "reader.wordMeaningAll")}
                <ChevronUp size={12} aria-hidden="true" />
              </button>
            )}
          </>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
