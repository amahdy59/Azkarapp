import { QURAN_TEXT_STYLE, isQuranPassage } from "../quranTypography";
/* eslint-disable jsx-a11y/no-noninteractive-tabindex */
import { useDeferredValue, useId, useMemo, useState } from "react";
import { Search, X } from "../components/icons";
import { ZIKR_LABELS } from "../content/azkar";
import { SEARCHABLE_AZKAR, resolveSearchResultIndex } from "../content/searchCatalog";
import { CATEGORIES } from "../content/categories";
import type { AppLanguage, CategoryId } from "../types";
import { StatePanel } from "../components/StatePanel";
import { Header } from "../components/LayoutShells";
import { FIELD_LABEL_CLASS } from "../components/FormField";
import { t } from "../i18n";
import { useScreenFocus } from "../hooks/useScreenFocus";

import {
  getSearchSnippet,
  normalizeSearchText,
  searchKeyFor,
  splitHighlightedSearchTokens,
} from "../content/searchNormalization";

// ─── Recent-search persistence ────────────────────────────────────────────────
// Stored per-language so Arabic and English histories don't overwrite each other.
const MAX_RECENTS = 5;
const RESULT_BATCH_SIZE = 20;

function recentsKey(language: AppLanguage): string {
  return `azkarapp_recent_searches_${language}`;
}

export function normalizeRecentSearches(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value.flatMap((item) => {
        if (typeof item !== "string") return [];
        const normalized = item.trim().slice(0, 120);
        return normalized ? [normalized] : [];
      }),
    ),
  ].slice(0, MAX_RECENTS);
}

function loadRecents(language: AppLanguage): string[] {
  try {
    const stored = localStorage.getItem(recentsKey(language));
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return normalizeRecentSearches(parsed);
  } catch {
    return [];
  }
}

function saveRecents(language: AppLanguage, recents: string[]): void {
  try {
    localStorage.setItem(recentsKey(language), JSON.stringify(normalizeRecentSearches(recents)));
  } catch {
    // ignore storage errors
  }
}

function renderHighlightedText(text: string, query: string) {
  return splitHighlightedSearchTokens(text, query).map((segment, index) =>
    segment.matched ? (
      <mark key={index} className="bg-transparent font-bold text-primary underline">
        {segment.text}
      </mark>
    ) : (
      segment.text
    ),
  );
}

// ─── CategoryBadge ────────────────────────────────────────────────────────────
export function CategoryBadge({ catId, language }: { catId: CategoryId; language: AppLanguage }) {
  const isArabic = language === "ar";
  const cat = CATEGORIES.find((c) => c.id === catId);
  const label = isArabic ? (cat?.nameArabic ?? catId) : (cat?.name ?? catId);
  const isPrimary = catId === "morning";
  const isSecondary = catId === "evening";
  const className = isPrimary
    ? "bg-primary text-primary-foreground"
    : isSecondary
      ? "bg-secondary text-secondary-foreground"
      : "bg-muted text-foreground";

  return (
    <div className={`flex items-center justify-center rounded-full px-2 py-1 shrink-0 ${className}`}>
      <p className="text-xs font-medium font-sans leading-normal [overflow-wrap:anywhere]">{label}</p>
    </div>
  );
}

// ─── SearchScreen ─────────────────────────────────────────────────────────────
export function SearchScreen({
  onBack,
  onZikr,
  language,
  direction,
  initialQuery = "",
  onQueryChange,
}: {
  onBack: () => void;
  onZikr: (catId: CategoryId, i: number) => void;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  initialQuery?: string;
  onQueryChange?: (query: string) => void;
}) {
  const isArabic = language === "ar";
  useScreenFocus(t(language, "search.inputAriaLabel"));
  const searchInputId = useId();
  const [q, setQ] = useState(() => initialQuery.trim());
  const [resultPage, setResultPage] = useState({ query: "", count: RESULT_BATCH_SIZE });
  const changeQuery = (query: string) => {
    setQ(query);
    onQueryChange?.(query);
  };
  const deferredQuery = useDeferredValue(q.trim());
  const visibleCount = resultPage.query === deferredQuery ? resultPage.count : RESULT_BATCH_SIZE;

  // Load per-language history from localStorage; no hardcoded defaults.
  const [recents, setRecents] = useState<string[]>(() => loadRecents(language));

  const results = useMemo(() => {
    if (deferredQuery.length < 2) return [];
    const normalizedQuery = normalizeSearchText(deferredQuery);
    if (!normalizedQuery) return [];
    return SEARCHABLE_AZKAR.filter(
      (zikr) =>
        !zikr.isCollectionIntroduction && searchKeyFor(zikr, ZIKR_LABELS[zikr.id] ?? "").includes(normalizedQuery),
    );
  }, [deferredQuery]);

  const handleSubmit = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecents((current) => {
      // Move to top if already present, otherwise prepend
      const next = [trimmed, ...current.filter((s) => s !== trimmed)].slice(0, MAX_RECENTS);
      saveRecents(language, next);
      return next;
    });
    changeQuery(trimmed);
  };

  const handleRemoveRecent = (term: string) => {
    setRecents((current) => {
      const next = current.filter((s) => s !== term);
      saveRecents(language, next);
      return next;
    });
  };

  const handleClearAllRecents = () => {
    setRecents([]);
    saveRecents(language, []);
  };

  // Result count label — English distinguishes singular/plural; Arabic uses a single template.
  const resultCountLabel =
    results.length === 1
      ? t(language, "search.resultsSingular", { query: q })
      : t(language, "search.resultsPlural", { count: String(results.length), query: q });

  return (
    <div
      className="mx-auto flex h-full min-h-0 w-full max-w-[var(--content-page)] flex-col bg-background slide-in-from-right"
      dir={direction}
    >
      <Header title={t(language, "search.title")} onBack={onBack} language={language} />
      {/* Search bar */}
      <div className="flex shrink-0 items-end gap-3 px-page py-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={searchInputId} className={`mb-1.5 block ${FIELD_LABEL_CLASS}`}>
            {t(language, "search.inputAriaLabel")}
          </label>
          <div className="field-shell flex min-h-11 items-center gap-3 rounded-full border border-border-control bg-card px-4">
            <Search size={18} className="shrink-0 text-primary" aria-hidden="true" />
            <input
              id={searchInputId}
              type="text"
              placeholder={t(language, "search.placeholder")}
              value={q}
              dir={q.trim() ? "auto" : direction}
              lang={language}
              autoComplete="off"
              onChange={(e) => changeQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit(q)}
              className="min-w-0 flex-1 bg-transparent text-start font-sans text-sm leading-[22px] text-foreground focus:outline-none"
            />
            {q && (
              <button
                type="button"
                onClick={() => changeQuery("")}
                className="-me-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                aria-label={t(language, "search.clearAriaLabel")}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div
        role="region"
        aria-label={t(language, "search.placeholder")}
        tabIndex={0}
        className="flex-1 overflow-y-auto px-page outline-none focus-visible:ring-1 focus-visible:ring-ring/40"
      >
        {/* Recent searches — shown when input is empty and there is history */}
        {!q && recents.length > 0 && (
          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-label text-muted-foreground font-semibold font-sans leading-[18px]">
                {t(language, "search.recentTitle")}
              </p>
              <button
                type="button"
                onClick={handleClearAllRecents}
                className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                {t(language, "search.clearAllRecents")}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recents.map((term) => (
                <div key={term} className="flex items-center rounded-full bg-secondary text-secondary-foreground">
                  <button
                    type="button"
                    onClick={() => changeQuery(term)}
                    className="min-h-11 rounded-full px-4 text-label font-medium font-sans leading-[20px] text-start transition-[color,background-color,border-color,transform] active:scale-95 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                  >
                    {term}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveRecent(term)}
                    className="flex items-center justify-center w-11 h-11 rounded-full text-secondary-foreground/70 hover:text-secondary-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                    aria-label={t(language, "search.removeAriaLabel", { term })}
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {q.trim().length >= 2 && (
          <div className="flex flex-col gap-2">
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={
                results.length
                  ? "mb-1 text-label text-muted-foreground font-semibold font-sans leading-normal"
                  : "sr-only"
              }
            >
              {results.length > 0 ? resultCountLabel : t(language, "search.emptyTitle")}
            </p>
            {results.length === 0 ? (
              <StatePanel
                kind="empty-search"
                language={language}
                title={t(language, "search.emptyTitle")}
                description={t(language, "search.emptyDescription")}
                actionLabel={t(language, "search.emptyAction")}
                onAction={() => changeQuery("")}
              />
            ) : (
              results.slice(0, visibleCount).map((z) => {
                const category = CATEGORIES.find((item) => item.id === z.category)!;
                const sourceText = isArabic ? z.arabicText : z.translation;
                const surahTitle = isArabic ? z.surahNameArabic : z.surahNameEnglish;
                const label = surahTitle || getSearchSnippet(sourceText, deferredQuery);
                const subtitle = surahTitle
                  ? getSearchSnippet(sourceText, deferredQuery)
                  : isArabic
                    ? category.nameArabic
                    : z.transliteration;
                const rawEnglishTitle = (z.surahNameEnglish || ZIKR_LABELS[z.id] || label.split(".")[0] || label || "")
                  .slice(0, 64)
                  .trim();
                const accessibleTitle = isArabic ? (z.surahNameArabic ?? label.slice(0, 48)) : rawEnglishTitle;
                return (
                  <button
                    key={z.id}
                    data-testid="search-result"
                    onClick={() => {
                      handleSubmit(q);
                      const zIdx = resolveSearchResultIndex(z);
                      if (zIdx >= 0) onZikr(z.category, zIdx);
                    }}
                    aria-label={t(language, "search.resultAriaLabel", {
                      title: accessibleTitle,
                      category: isArabic ? category.nameArabic : category.name,
                    })}
                    className="flex min-h-[72px] w-full flex-wrap items-center justify-between gap-2 [overflow-wrap:anywhere] rounded-3xl border border-border/40 bg-card px-4 py-3 shadow-raised hover:border-primary/40 transition-[color,background-color,border-color,box-shadow] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                  >
                    <div className="flex min-w-0 flex-[1_1_14rem] flex-col items-start gap-1">
                      <p
                        className={`w-full text-start ${isArabic ? "zikr-text" : "font-sans"} text-title font-semibold leading-relaxed text-foreground`}
                        style={isArabic && !surahTitle && isQuranPassage(z) ? QURAN_TEXT_STYLE : undefined}
                        dir={isArabic ? "rtl" : "ltr"}
                        lang={isArabic ? "ar" : "en"}
                      >
                        {renderHighlightedText(label, deferredQuery)}
                      </p>
                      {subtitle && (
                        <p
                          // Two lines rather than one: Arabic previews lose their
                          // sense far earlier than Latin text when clipped mid-phrase.
                          className="line-clamp-2 w-full text-start font-sans text-sm leading-relaxed text-muted-foreground"
                          style={isArabic && surahTitle && isQuranPassage(z) ? QURAN_TEXT_STYLE : undefined}
                          dir={isArabic ? "rtl" : "ltr"}
                          lang={isArabic ? "ar" : "en"}
                        >
                          {renderHighlightedText(subtitle, deferredQuery)}
                        </p>
                      )}
                    </div>
                    <div className="max-w-full">
                      <CategoryBadge catId={z.category} language={language} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}

        {results.length > visibleCount && (
          <button
            type="button"
            className="mt-3 min-h-11 w-full rounded-xl border border-border bg-card px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
            onClick={() => setResultPage({ query: deferredQuery, count: visibleCount + RESULT_BATCH_SIZE })}
          >
            {t(language, "search.loadMore", {
              count: Math.min(RESULT_BATCH_SIZE, results.length - visibleCount).toLocaleString(
                language === "ar" ? "ar-EG" : "en-US",
              ),
            })}
          </button>
        )}

        {/* Hint — shown when input is empty */}
        {!q && (
          <div className="py-6 flex flex-col items-center gap-3">
            <div className="w-full h-px opacity-15 bg-muted-foreground" />
            <p className="text-xs text-muted-foreground font-sans leading-[18px] text-center">
              {t(language, "search.hint")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
