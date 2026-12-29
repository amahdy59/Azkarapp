import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Search, X } from "./icons";
import { LearningPageJump } from "./LearningPageJump";
import { LearningContentsGroup } from "./LearningContentsGroup";
import { learningContentsEntries } from "../learning/contentsNavigation";
import { umrahSections } from "../learning/umrahReader";
import { type LearningReadingTarget } from "../learning/readingNavigation";
import type { LearningPassageBookmark } from "../learning/learningState";
import { TabList, tabPanelProps } from "./Tabs";
import { Button } from "./ui/button";
import { learningT } from "../i18n/learning";
import { getSearchSnippet, normalizeSearchText } from "../content/searchNormalization";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
import type { LearningPack } from "../learning/types";

export function LearningContents({
  language,
  direction,
  pack,
  unitId,
  selectedHeading,
  bookmarks,
  passageBookmarks = [],
  onRemovePassageBookmark,
  searchQuery,
  onSearchQueryChange,
  matchCount = 0,
  activeMatchIndex = 0,
  onStepMatch,
  linkFor,
  onNavigate,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  pack: LearningPack;
  unitId?: string;
  selectedHeading?: string;
  bookmarks: string[];
  passageBookmarks?: readonly LearningPassageBookmark[];
  onRemovePassageBookmark?: (id: string) => void;
  searchQuery?: string;
  onSearchQueryChange?: (next: string) => void;
  matchCount?: number;
  activeMatchIndex?: number;
  onStepMatch?: (delta: -1 | 1) => void;
  linkFor: (id: string) => string;
  onNavigate: (id: string, target?: LearningReadingTarget) => void;
}) {
  const id = useId();
  const [localQuery, setLocalQuery] = useState("");
  const query = searchQuery ?? localQuery;
  const setQuery = (next: string) => {
    setLocalQuery(next);
    onSearchQueryChange?.(next);
  };
  const [mode, setMode] = useState<"contents" | "bookmarks">("contents");
  const normalized = normalizeSearchText(query);
  const list = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const validContents = useMemo(() => learningContentsEntries(pack), [pack]);
  const availablePassages = useMemo(
    () => passageBookmarks.filter((item) => pack.units.some((unit) => unit.id === item.unitId)),
    [pack, passageBookmarks],
  );
  const activeSection = useMemo(() => {
    const order = new Map(pack.units.map((unit, index) => [unit.id, index]));
    const current = unitId ? order.get(unitId) : undefined;
    if (current === undefined) return undefined;
    let nearest = -1;
    let selected: (typeof validContents)[number] | undefined;
    for (const entry of validContents) {
      const position = order.get(entry.unitId);
      if (position !== undefined && position <= current && position > nearest) {
        nearest = position;
        selected = entry;
      }
    }
    return (
      validContents.find(
        (entry) =>
          entry.unitId === unitId &&
          selectedHeading &&
          entry.target.kind === "heading" &&
          entry.target.text === selectedHeading,
      ) || selected
    );
  }, [pack, unitId, selectedHeading, validContents]);
  const entries = useMemo<{ unitId: string; title: string; excerpt?: string; target?: LearningReadingTarget }[]>(
    () =>
      normalized
        ? pack.units
            .filter((unit) => normalizeSearchText(unit.text).includes(normalized))
            .map((unit) => ({ unitId: unit.id, title: unit.title, excerpt: getSearchSnippet(unit.text, query) }))
        : mode === "bookmarks"
          ? pack.units
              .filter((unit) => bookmarks.includes(unit.id))
              .map((unit) => ({ unitId: unit.id, title: unit.title }))
          : validContents,
    [normalized, query, mode, pack, bookmarks, validContents],
  );
  useEffect(() => {
    const region = list.current;
    const selected = region?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!region || !selected) return;
    // Reveal within the index only; leave reading position and keyboard focus alone.
    const reveal = () => {
      if (!region.clientHeight) return;
      const bounds = region.getBoundingClientRect();
      const item = selected.getBoundingClientRect();
      const top = bounds.top + region.clientTop;
      const bottom = top + region.clientHeight;
      if (item.top < top || item.height > region.clientHeight) region.scrollTop += item.top - top;
      else if (item.bottom > bottom) region.scrollTop += item.bottom - bottom;
    };
    reveal();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(reveal);
    observer.observe(region);
    observer.observe(selected);
    return () => observer.disconnect();
  }, [entries, activeSection, unitId, mode, normalized, pack]);
  const renderEntry = (entry: (typeof entries)[number], index: number) => (
    <li key={`${entry.unitId}-${index}`}>
      <a
        href={linkFor(entry.unitId)}
        data-source-unit={entry.unitId}
        data-source-page={String(pack.units.find((unit) => unit.id === entry.unitId)?.sourcePage ?? 1)}
        lang={pack.language}
        dir={pack.language === "ar" ? "rtl" : "ltr"}
        aria-current={
          (normalized || mode === "bookmarks" ? entry.unitId === unitId : entry === activeSection)
            ? "location"
            : undefined
        }
        onClick={(event) => {
          if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onNavigate(
            entry.unitId,
            normalized
              ? { kind: "search", text: query }
              : mode === "contents"
                ? (entry.target ?? { kind: "page" })
                : undefined,
          );
        }}
      >
        <span className="learn-contents-label">
          {entry.title}
          {entry === activeSection && !normalized && mode === "contents" && (
            <span className="learn-contents-current">{learningT(language, "currentSection")}</span>
          )}
          {entry.excerpt && <span className="learn-search-excerpt">{entry.excerpt}</span>}
        </span>
        <bdi className="learn-contents-page text-sm text-muted-foreground">
          <span className="sr-only">{learningT(language, "pageNumber")}: </span>
          {formatNumerals(pack.units.find((unit) => unit.id === entry.unitId)?.sourcePage ?? 1, language)}
        </bdi>
      </a>
    </li>
  );
  return (
    <div className="learn-contents">
      <div className="space-y-3 p-3">
        <TabList
          value={mode}
          onChange={setMode}
          direction={direction}
          idPrefix={id}
          aria-label={learningT(language, "contents")}
          className="learn-contents-tabs flex flex-wrap gap-1"
          itemClassName={() =>
            "flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 px-2 py-2 text-sm focus-visible:outline focus-visible:outline-ring"
          }
          tabs={[
            {
              value: "contents",
              label: learningT(language, "sections"),
            },
            {
              value: "bookmarks",
              label: learningT(language, "bookmarksShort"),
            },
          ]}
        />
        <label htmlFor={`${id}-search`} className="sr-only">
          {learningT(language, "search")}
        </label>
        <div className="relative">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-3.5 text-muted-foreground"
          />
          <input
            ref={searchInput}
            id={`${id}-search`}
            type="search"
            dir="auto"
            placeholder={learningT(language, "search")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-describedby={`${id}-help`}
            className="learn-contents-search-input min-h-11 w-full min-w-0 rounded-xl border border-border-control bg-background py-2 pe-11 ps-10 text-base text-foreground focus-visible:outline focus-visible:outline-ring"
          />
          {query.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={learningT(language, "clearSearch")}
              className="learn-search-clear"
              onClick={() => {
                setQuery("");
                searchInput.current?.focus();
              }}
            >
              <X size={16} aria-hidden="true" />
            </Button>
          )}
        </div>
        <p id={`${id}-help`} className="sr-only">
          {learningT(language, "searchHelp")}
        </p>
        {normalized && (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p role="status" className="text-sm">
                {learningT(language, "results", { count: formatNumerals(entries.length, language) })}
              </p>
              {matchCount > 0 && onStepMatch && (
                <div className="flex items-center gap-1" role="group" aria-label={learningT(language, "search")}>
                  <span className="text-xs text-muted-foreground">
                    {learningT(language, "searchMatches", {
                      current: formatNumerals(activeMatchIndex + 1, language),
                      total: formatNumerals(matchCount, language),
                    })}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={learningT(language, "previousMatch")}
                    onClick={() => onStepMatch(-1)}
                  >
                    <ChevronUp size={16} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={learningT(language, "nextMatch")}
                    onClick={() => onStepMatch(1)}
                  >
                    <ChevronDown size={16} aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
        <LearningPageJump language={language} pack={pack} onNavigate={onNavigate} />
      </div>
      <div ref={list} {...tabPanelProps(id, mode)} role="tabpanel" className="learn-contents-list">
        {mode === "bookmarks" && !normalized && availablePassages.length > 0 && (
          <ul className="learn-saved-passages">
            {availablePassages.map((passage) => (
              <li key={passage.id} className="learn-saved-passage-row">
                <a
                  href={linkFor(passage.unitId)}
                  lang={pack.language}
                  dir={pack.language === "ar" ? "rtl" : "ltr"}
                  onClick={(event) => {
                    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    onNavigate(passage.unitId);
                  }}
                >
                  <span className="learn-contents-label">
                    <strong>{passage.title}</strong>
                    <span className="learn-search-excerpt">{passage.preview}</span>
                  </span>
                  <bdi className="learn-contents-page text-sm text-muted-foreground">
                    {formatNumerals(passage.sourcePage, language)}
                  </bdi>
                </a>
                {onRemovePassageBookmark && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`${learningT(language, "undo")}: ${passage.title}`}
                    onClick={() => onRemovePassageBookmark(passage.id)}
                  >
                    <X size={16} aria-hidden="true" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {!entries.length && (mode !== "bookmarks" || !availablePassages.length) && (
          <p className="p-3 text-sm text-muted-foreground">
            {learningT(language, normalized ? "noResults" : "noBookmarks")}
          </p>
        )}
        <nav
          aria-label={learningT(language, normalized ? "search" : mode === "bookmarks" ? "bookmarksShort" : "sections")}
        >
          {pack.resourceId === "dalil-al-mutamir-full" &&
          mode === "contents" &&
          !normalized &&
          entries.every((entry) => {
            const page = pack.units.find((unit) => unit.id === entry.unitId)?.sourcePage;
            return page !== undefined && umrahSections.some((section) => page >= section.page && page <= section.end);
          }) ? (
            <ol className="learn-contents-groups">
              {umrahSections.map((section) => {
                const sectionEntries = entries.filter((entry) => {
                  const page = pack.units.find((unit) => unit.id === entry.unitId)?.sourcePage;
                  return page !== undefined && page >= section.page && page <= section.end;
                });
                if (!sectionEntries.length) return null;
                return (
                  <li key={section.page}>
                    <LearningContentsGroup
                      title={learningT(language, section.label)}
                      current={sectionEntries.some((entry) => entry === activeSection)}
                      count={sectionEntries.length}
                      language={language}
                    >
                      {sectionEntries.map(renderEntry)}
                    </LearningContentsGroup>
                  </li>
                );
              })}
            </ol>
          ) : (
            <ol>{entries.map(renderEntry)}</ol>
          )}
        </nav>
      </div>
    </div>
  );
}
