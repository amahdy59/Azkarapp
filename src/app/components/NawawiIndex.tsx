import { Bookmark, BookmarkCheck, BookOpen, Search } from "./icons";
import { Button } from "./ui/button";
import { nawawiT } from "../i18n/nawawi";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
import edition from "../learning/nawawi.review.json";
import commentary from "../learning/nawawi-commentary.review.json";

function normalizeQuery(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}|ـ/gu, "")
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .trim()
    .toLowerCase();
}
const entries = edition.lessons.map((lesson, index) => ({
  number: lesson.number,
  id: lesson.id,
  title: lesson.title,
  arabic: commentary[index]!.title,
  search: normalizeQuery(lesson.title + " " + commentary[index]!.title),
}));

export function NawawiIndex({
  language,
  bookmarks,
  savedIndex,
  current,
  onSelect,
  query,
  setQuery,
  savedOnly,
  setSavedOnly,
}: {
  language: AppLanguage;
  bookmarks: readonly string[];
  savedIndex: number;
  current: number | null;
  onSelect: (index: number) => void;
  query: string;
  setQuery: (value: string) => void;
  savedOnly: boolean;
  setSavedOnly: (value: boolean) => void;
}) {
  const search = normalizeQuery(query);
  const results = entries.filter(
    (row) =>
      (!savedOnly || bookmarks.includes(row.id)) &&
      (!search ||
        (/^\d+$/.test(search) ? String(row.number) === search : row.search.includes(search)) ||
        row.search.includes(search)),
  );
  return (
    <section className="nawawi-directory">
      <div className="nawawi-directory-controls">
        <h2 className="sr-only">{nawawiT(language, "hadithIndex")}</h2>
        <div className="nawawi-directory-actions">
          <label className="nawawi-search-field">
            <Search aria-hidden="true" />
            <span className="sr-only">{nawawiT(language, "hadithSearch")}</span>
            <input
              type="search"
              placeholder={nawawiT(language, "hadithSearch")}
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
            />
          </label>
          <Button
            variant="outline"
            title={nawawiT(language, "bookmarkedOnly")}
            aria-label={nawawiT(language, "bookmarkedOnly")}
            aria-pressed={savedOnly}
            onClick={() => setSavedOnly(!savedOnly)}
          >
            {savedOnly ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
            <span>{nawawiT(language, "bookmarkedOnly")}</span>
          </Button>
          {current === null && savedIndex >= 0 && (
            <Button
              title={nawawiT(language, "hadithResume", { number: formatNumerals(savedIndex + 1, language) })}
              className="nawawi-resume"
              variant="ghost"
              onClick={() => onSelect(savedIndex)}
            >
              <BookOpen aria-hidden="true" />
              <span>{nawawiT(language, "hadithResume", { number: formatNumerals(savedIndex + 1, language) })}</span>
            </Button>
          )}
        </div>
        <p role="status" className={results.length ? "sr-only" : "nawawi-count"}>
          {results.length
            ? nawawiT(language, "resultCount", { count: formatNumerals(results.length, language) })
            : nawawiT(language, "hadithNoMatches")}
        </p>
      </div>
      <ol className="nawawi-results" aria-label={nawawiT(language, "hadithIndex")}>
        {results.map((item) => (
          <li key={item.id}>
            <button
              className="nawawi-index-row"
              data-hadith-index={item.number - 1}
              aria-current={current === item.number - 1 ? "page" : undefined}
              onClick={() => onSelect(item.number - 1)}
            >
              <span className="nawawi-index-number">{formatNumerals(item.number, language)}</span>
              <span className="nawawi-index-titles">
                <strong lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
                  {language === "ar" ? item.arabic : item.title}
                </strong>
                <span lang={language === "ar" ? "en" : "ar"} dir={language === "ar" ? "ltr" : "rtl"}>
                  {language === "ar" ? item.title : item.arabic}
                </span>
              </span>
              {bookmarks.includes(item.id) && <BookmarkCheck role="img" aria-label={nawawiT(language, "bookmark")} />}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
