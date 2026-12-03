import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Search } from "./icons";
import { LearningPageJump } from "./LearningPageJump";
import { learningHeadingTarget, type LearningReadingTarget } from "../learning/readingNavigation";
import { TabList, tabPanelProps } from "./Tabs";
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
  linkFor,
  onNavigate,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  pack: LearningPack;
  unitId?: string;
  selectedHeading?: string;
  bookmarks: string[];
  linkFor: (id: string) => string;
  onNavigate: (id: string, target?: LearningReadingTarget) => void;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"contents" | "bookmarks">("contents");
  const normalized = normalizeSearchText(query);
  const list = useRef<HTMLDivElement>(null);
  const activeSection = useMemo(() => {
    const order = new Map(pack.units.map((unit, index) => [unit.id, index]));
    const current = unitId ? order.get(unitId) : undefined;
    if (current === undefined) return undefined;
    let nearest = -1;
    let selected: (typeof pack.contents)[number] | undefined;
    for (const entry of pack.contents) {
      const position = order.get(entry.unitId);
      if (position !== undefined && position <= current && position > nearest) {
        nearest = position;
        selected = entry;
      }
    }
    return (
      pack.contents.find(
        (entry) => entry.unitId === unitId && selectedHeading && learningHeadingTarget(pack, entry) === selectedHeading,
      ) || selected
    );
  }, [pack, unitId, selectedHeading]);
  const entries = useMemo(
    () =>
      normalized
        ? pack.units
            .filter((unit) => normalizeSearchText(unit.text).includes(normalized))
            .map((unit) => ({ unitId: unit.id, title: unit.title, excerpt: getSearchSnippet(unit.text, query) }))
        : mode === "bookmarks"
          ? pack.units
              .filter((unit) => bookmarks.includes(unit.id))
              .map((unit) => ({ unitId: unit.id, title: unit.title }))
          : pack.contents,
    [normalized, query, mode, pack, bookmarks],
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
            id={`${id}-search`}
            type="search"
            dir="auto"
            placeholder={learningT(language, "search")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-describedby={`${id}-help`}
            className="min-h-11 w-full min-w-0 rounded-xl border border-border-control bg-background py-2 pe-3 ps-10 text-base text-foreground focus-visible:outline focus-visible:outline-ring"
          />
        </div>
        <p id={`${id}-help`} className="sr-only">
          {learningT(language, "searchHelp")}
        </p>
        {normalized && (
          <p role="status" className="text-sm">
            {learningT(language, "results", { count: formatNumerals(entries.length, language) })}
          </p>
        )}
        <LearningPageJump language={language} pack={pack} onNavigate={onNavigate} />
      </div>
      <div ref={list} {...tabPanelProps(id, mode)} role="tabpanel" className="learn-contents-list">
        {!entries.length && (
          <p className="p-3 text-sm text-muted-foreground">
            {learningT(language, normalized ? "noResults" : "noBookmarks")}
          </p>
        )}
        <ol>
          {entries.map((entry, index) => (
            <li key={`${entry.unitId}-${index}`}>
              <a
                href={linkFor(entry.unitId)}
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
                        ? { kind: "heading", text: learningHeadingTarget(pack, entry) || entry.title }
                        : undefined,
                  );
                }}
              >
                <span className="learn-contents-label">
                  {entry.title}
                  {"excerpt" in entry && <span className="learn-search-excerpt">{String(entry.excerpt)}</span>}
                </span>
                <bdi className="learn-contents-page text-sm text-muted-foreground">
                  {formatNumerals(pack.units.find((unit) => unit.id === entry.unitId)!.sourcePage, language)}
                </bdi>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
