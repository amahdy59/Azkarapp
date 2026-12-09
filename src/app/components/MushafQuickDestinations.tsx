import { useId, useMemo, useState } from "react";
import type { AppLanguage } from "../types";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import { JUZS, SURAHS, getSurahShortName, searchSurahs } from "../content/surahInfo";
import { normalizeSearchText } from "../content/searchNormalization";
import { MAX_MUSHAF_SHORTCUTS, MUSHAF_PAGE_POSITIONS, normalizeMushafNumerals } from "../mushafDestinations";
import { Bookmark, Check, ChevronUp, ChevronDown } from "./icons";
import { FIELD_CONTROL_CLASS, FIELD_LABEL_CLASS } from "./FormField";

export interface MushafDestination {
  id: string;
  page: number;
  label: string;
  surah?: number;
}
export function shortcutDestination(id: string, language: AppLanguage): MushafDestination {
  const number = Number(id.split(":")[1]);
  if (id.startsWith("surah:")) {
    const surah = SURAHS[number - 1]!;
    return { id, surah: number, page: surah.startPage, label: getSurahShortName(number, language) };
  }
  const juz = JUZS[number - 1]!;
  return {
    id,
    page: juz.startPage,
    label:
      number === 30 ? t(language, "mushafDestinations.juzAmma") : language === "ar" ? juz.nameArabic : juz.nameEnglish,
  };
}

export function MushafQuickDestinations({
  language,
  currentPage,
  selectedId,
  shortcuts,
  onPreview,
  onBookmarks,
  onCustomize,
}: {
  language: AppLanguage;
  currentPage: number;
  selectedId?: string;
  shortcuts: readonly string[];
  onPreview: (destination: MushafDestination) => void;
  onBookmarks: () => void;
  onCustomize: () => void;
}) {
  return (
    <div className="mushaf-destinations" data-testid="mushaf-quick-destinations">
      <section className="mushaf-destination-resume" aria-label={t(language, "mushafDestinations.continue")}>
        <h3>{t(language, "mushafDestinations.continue")}</h3>
        <div className="mushaf-destination-resume-grid">
          <button
            type="button"
            className="mushaf-index-choice"
            data-quick-destination="current"
            aria-pressed={selectedId === "current"}
            onClick={() =>
              onPreview({ id: "current", page: currentPage, label: t(language, "mushaf.readingPosition") })
            }
          >
            <Bookmark size={16} aria-hidden="true" />
            {t(language, "mushaf.readingPosition")}
            {selectedId === "current" && <Check size={14} aria-hidden="true" />}
            <span className="text-xs text-muted-foreground">
              {t(language, "mushaf.pageShort", { page: formatNumerals(currentPage, language) })}
            </span>
          </button>
          <button
            type="button"
            className="mushaf-index-choice"
            data-quick-destination="bookmarks"
            onClick={onBookmarks}
          >
            <Bookmark size={16} aria-hidden="true" />
            {t(language, "mushafDestinations.myBookmarks")}
          </button>
        </div>
      </section>
      <section className="mushaf-destination-positions" aria-label={t(language, "mushafDestinations.positions")}>
        <h3>{t(language, "mushafDestinations.positions")}</h3>
        <p className="text-xs text-muted-foreground">{t(language, "mushafDestinations.byPages")}</p>
        <div className="mushaf-destination-position-grid">
          {MUSHAF_PAGE_POSITIONS.map(({ eighth, page, percent }) => {
            const id = `position:${eighth}`;
            const label = t(language, `mushafDestinations.position${eighth}`);
            return (
              <button
                key={id}
                type="button"
                className="mushaf-index-choice mushaf-destination-position"
                data-quick-destination={id}
                aria-label={`${label} · ${formatNumerals(percent, language)}%`}
                aria-pressed={selectedId === id}
                onClick={() =>
                  onPreview({ id, page, label: `${label} · ${t(language, "mushafDestinations.byPagesShort")}` })
                }
              >
                <span>
                  {label}
                  {selectedId === id && <Check size={14} aria-hidden="true" />}
                </span>
                <span className="text-xs text-muted-foreground" dir="ltr">
                  {formatNumerals(percent, language)}%
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <section className="mushaf-destination-shortcuts" aria-label={t(language, "mushafDestinations.shortcuts")}>
        <div className="mushaf-destination-heading">
          <h3>{t(language, "mushafDestinations.shortcuts")}</h3>
          <button type="button" className="mushaf-index-action" onClick={onCustomize}>
            {t(language, "mushafDestinations.customize")}
          </button>
        </div>
        <p className="text-xs text-muted-foreground">{t(language, "mushafDestinations.examples")}</p>
        <div className="mushaf-destination-shortcut-grid">
          {shortcuts.map((id) => {
            const destination = shortcutDestination(id, language);
            return (
              <button
                key={id}
                type="button"
                className="mushaf-index-choice"
                data-quick-destination={id}
                aria-pressed={selectedId === id}
                onClick={() => onPreview(destination)}
              >
                {destination.label}
                {selectedId === id && <Check size={14} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        {!shortcuts.length && (
          <p className="text-sm text-muted-foreground">{t(language, "mushafDestinations.noShortcuts")}</p>
        )}
      </section>
    </div>
  );
}

export function MushafShortcutEditor({
  language,
  value,
  onChange,
}: {
  language: AppLanguage;
  value: readonly string[];
  onChange: (next: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"surah" | "juz">("surah");
  const inputId = useId();
  const choices = useMemo(
    () =>
      kind === "surah"
        ? searchSurahs(normalizeMushafNumerals(query), language).map((s) => `surah:${s.number}`)
        : JUZS.filter((j) =>
            /^\d+$/.test(normalizeMushafNumerals(query).trim())
              ? j.number === Number(normalizeMushafNumerals(query))
              : normalizeSearchText(
                  `${j.nameArabic} ${j.nameEnglish} ${shortcutDestination(`juz:${j.number}`, language).label}`,
                ).includes(normalizeSearchText(query)),
          ).map((j) => `juz:${j.number}`),
    [kind, query, language],
  );
  const move = (index: number, delta: number) => {
    const next = [...value];
    [next[index], next[index + delta]] = [next[index + delta]!, next[index]!];
    onChange(next);
  };
  return (
    <div className="mushaf-shortcut-editor">
      <h3>{t(language, "mushafDestinations.customizeTitle")}</h3>
      <p className="text-sm text-muted-foreground" id={`${inputId}-hint`}>
        {t(language, "mushafDestinations.chooseUpTo", { count: formatNumerals(MAX_MUSHAF_SHORTCUTS, language) })}
      </p>
      <label className={FIELD_LABEL_CLASS} htmlFor={inputId}>
        {t(language, "mushafDestinations.search")}
      </label>
      <input
        id={inputId}
        type="search"
        className={FIELD_CONTROL_CLASS}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-describedby={`${inputId}-hint`}
      />
      <fieldset className="mushaf-shortcut-kinds">
        <legend className="sr-only">{t(language, "mushafDestinations.destinationType")}</legend>
        {(["surah", "juz"] as const).map((type) => (
          <label key={type}>
            <input
              type="radio"
              name={`${inputId}-type`}
              value={type}
              checked={kind === type}
              onChange={() => {
                setKind(type);
                setQuery("");
              }}
            />
            {t(language, type === "surah" ? "mushaf.tabSurahs" : "mushaf.tabJuzs")}
          </label>
        ))}
      </fieldset>
      <p className="text-xs text-muted-foreground" role="status">
        {t(language, "mushafDestinations.selectedCount", {
          count: formatNumerals(value.length, language),
          max: formatNumerals(MAX_MUSHAF_SHORTCUTS, language),
        })}
      </p>
      <details className="mushaf-shortcut-order-disclosure">
        <summary>{t(language, "mushafDestinations.order")}</summary>
        <ol className="mushaf-shortcut-order" aria-label={t(language, "mushafDestinations.order")}>
          {value.map((id, index) => {
            const label = shortcutDestination(id, language).label;
            return (
              <li key={id}>
                <span>{label}</span>
                <div>
                  <button
                    type="button"
                    className="mushaf-index-action"
                    disabled={index === 0}
                    aria-label={t(language, "mushafDestinations.moveEarlier", { name: label })}
                    onClick={() => move(index, -1)}
                  >
                    <ChevronUp size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="mushaf-index-action"
                    disabled={index === value.length - 1}
                    aria-label={t(language, "mushafDestinations.moveLater", { name: label })}
                    onClick={() => move(index, 1)}
                  >
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </details>
      <div className="mushaf-shortcut-options">
        {choices.map((id) => (
          <label key={id}>
            <input
              type="checkbox"
              checked={value.includes(id)}
              disabled={!value.includes(id) && value.length >= MAX_MUSHAF_SHORTCUTS}
              onChange={(event) =>
                onChange(event.target.checked ? [...value, id] : value.filter((item) => item !== id))
              }
            />
            {shortcutDestination(id, language).label}
          </label>
        ))}
      </div>
      {!choices.length && <p className="text-sm text-muted-foreground">{t(language, "mushaf.noSurahResults")}</p>}
    </div>
  );
}

export function MushafAyahLookup({
  language,
  busy,
  error,
  onLookup,
  onEdit,
}: {
  language: AppLanguage;
  busy: boolean;
  error: string;
  onLookup: (surah: number, ayah: number) => void;
  onEdit: () => void;
}) {
  const id = useId();
  const [surah, setSurah] = useState(1);
  const [ayah, setAyah] = useState(formatNumerals(1, language));
  const [invalid, setInvalid] = useState(false);
  const [open, setOpen] = useState(false);
  const last = SURAHS[surah - 1]!.versesCount;
  const message = invalid
    ? t(language, "mushafDestinations.invalidAyah", { last: formatNumerals(last, language) })
    : error;
  return (
    <details className="mushaf-ayah-lookup" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{t(language, "mushafDestinations.verse")}</summary>
      {open && (
        <form
          className="mushaf-ayah-fields"
          aria-busy={busy}
          onSubmit={(event) => {
            event.preventDefault();
            const normalized = normalizeMushafNumerals(ayah).trim();
            const number = /^\d+$/.test(normalized) ? Number(normalized) : NaN;
            if (!Number.isSafeInteger(number) || number < 1 || number > last) {
              setInvalid(true);
              return;
            }
            setInvalid(false);
            onLookup(surah, number);
          }}
        >
          <div>
            <label className={FIELD_LABEL_CLASS} htmlFor={`${id}-surah`}>
              {t(language, "mushafDestinations.surah")}
            </label>
            <select
              id={`${id}-surah`}
              className={FIELD_CONTROL_CLASS}
              value={surah}
              onChange={(event) => {
                setSurah(Number(event.target.value));
                setAyah(formatNumerals(1, language));
                setInvalid(false);
                onEdit();
              }}
            >
              {SURAHS.map((item) => (
                <option key={item.number} value={item.number}>
                  {getSurahShortName(item.number, language)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={FIELD_LABEL_CLASS} htmlFor={`${id}-ayah`}>
              {t(language, "mushafDestinations.ayah")}
            </label>
            <input
              id={`${id}-ayah`}
              className={FIELD_CONTROL_CLASS}
              inputMode="numeric"
              autoComplete="off"
              value={ayah}
              onChange={(event) => {
                setAyah(event.target.value);
                setInvalid(false);
                onEdit();
              }}
              aria-invalid={Boolean(message) || undefined}
              aria-describedby={message ? `${id}-error` : undefined}
            />
          </div>
          <button type="submit" className="mushaf-index-action" disabled={busy}>
            {t(language, "mushafDestinations.findAyah")}
          </button>
          <p className="text-sm text-muted-foreground" role="status">
            {busy ? t(language, "mushafDestinations.finding") : ""}
          </p>
          {message && (
            <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
              {message}
            </p>
          )}
        </form>
      )}
    </details>
  );
}
