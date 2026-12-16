import { useId, useMemo, useState } from "react";
import type { AuthenticZikrItem } from "../content/authenticAzkar";
import type { AppLanguage } from "../types";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import { Modal, SheetHeader } from "./ResponsiveSheet";
import { FIELD_CONTROL_CLASS, FIELD_LABEL_CLASS } from "./FormField";
import { normalizeDhikrSearch } from "./masbahaControls";
import { Button } from "./ui/button";
import { X, Check } from "./icons";
import "./masbaha.css";

/** Choosing a row immediately restores its screen-owned counter state. */
export function MasbahaDhikrSheet({
  items,
  current,
  savedItems,
  language,
  direction,
  onContinue,
  onClose,
}: {
  items: readonly AuthenticZikrItem[];
  current: AuthenticZikrItem;
  savedItems: Record<string, { count: number; target: number }>;
  language: AppLanguage;
  direction: "rtl" | "ltr";
  onContinue: (item: AuthenticZikrItem) => void;
  onClose: () => void;
}) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const searchable = items.length > 13;
  const filtered = useMemo(() => {
    const terms = normalizeDhikrSearch(query).split(/\s+/u).filter(Boolean);
    return items.filter((item) => {
      const searchable = normalizeDhikrSearch(
        `${item.textAr} ${item.textEn} ${item.shortNameAr} ${item.shortNameEn} ${item.categoryNameAr} ${item.categoryNameEn}`,
      );
      return terms.every((term) => searchable.includes(term));
    });
  }, [items, query]);
  return (
    <Modal
      protectedSurface
      open
      onClose={onClose}
      title={t(language, "counter.chooseDhikr")}
      language={language}
      direction={direction}
      showCloseButton={false}
      testId="masbaha-dhikr-sheet"
      className="masbaha-sheet"
    >
      <SheetHeader
        title={t(language, "counter.chooseDhikr")}
        onClose={onClose}
        language={language}
        direction={direction}
      />
      {searchable && (
        <div className="masbaha-search">
          <label htmlFor={searchId} className={FIELD_LABEL_CLASS}>
            {t(language, "counter.searchLabel")}
          </label>
          <div className="relative">
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className={`${FIELD_CONTROL_CLASS} pe-12`}
              placeholder={t(language, "counter.searchDhikrPlaceholder")}
              autoComplete="off"
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute end-0 top-0"
                aria-label={t(language, "common.clear")}
                onClick={() => setQuery("")}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      )}
      <div className="masbaha-sheet-body">
        {filtered.length ? (
          <div role="group" aria-label={t(language, "counter.chooseDhikr")} className="masbaha-dhikr-choices">
            {filtered.map((item) => {
              const saved = savedItems[item.id];
              const label = language === "ar" ? item.textAr : item.textEn;
              return (
                <button
                  type="button"
                  key={item.id}
                  aria-current={item.id === current.id ? "true" : undefined}
                  onClick={() => onContinue(item)}
                  onKeyDown={(event) => {
                    const buttons = Array.from(
                      event.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>("button"),
                    );
                    const index = buttons.indexOf(event.currentTarget);
                    const next =
                      event.key === "ArrowDown"
                        ? Math.min(index + 1, buttons.length - 1)
                        : event.key === "ArrowUp"
                          ? Math.max(index - 1, 0)
                          : event.key === "Home"
                            ? 0
                            : event.key === "End"
                              ? buttons.length - 1
                              : null;
                    if (next !== null) {
                      event.preventDefault();
                      buttons[next]?.focus();
                    }
                  }}
                  className="masbaha-dhikr-choice"
                  data-testid={`zikr-option-${item.id}`}
                >
                  {item.id === current.id && <Check aria-hidden="true" size={18} className="text-primary shrink-0" />}
                  <span className="min-w-0 w-full text-start">
                    <span className="masbaha-dhikr-choice-title" lang={language} dir="auto" title={label}>
                      {label}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                      {item.id === current.id && <span>{t(language, "counter.currentDhikr")}</span>}
                      {saved && saved.count > 0 && (
                        <bdi>
                          {t(language, "counter.savedCount", {
                            count: formatNumerals(saved.count, language),
                            target: formatNumerals(saved.target, language),
                          })}
                        </bdi>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="py-8 text-center space-y-3">
            <p role="status">{t(language, "counter.noDhikrResults")}</p>
            <Button variant="outline" onClick={() => setQuery("")}>
              {t(language, "counter.clearSearch")}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
