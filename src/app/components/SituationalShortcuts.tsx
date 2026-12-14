import { Home, Plane, Heart, PrayerRug, BookOpen, Info } from "./icons";
import { useId, useState } from "react";
import { CATEGORIES } from "../content/categories";
import { t } from "../i18n";
import { routeToHash } from "../routing";
import type { AppLanguage, CategoryId } from "../types";

const SHORTCUT_ICONS = {
  home: Home,
  travel: Plane,
  distress_anxiety: Heart,
  mosque: PrayerRug,
  food_drink: BookOpen,
  illness_ruqyah: Info,
};

const SHORTCUT_LABELS = {
  home: "home.shortcutHome",
  travel: "home.shortcutTravel",
  distress_anxiety: "home.shortcutDistress",
  mosque: "home.shortcutMosque",
  food_drink: "home.shortcutFood",
  illness_ruqyah: "home.shortcutIllness",
} as const;

const QUICK_CATEGORIES = ["home", "travel", "distress_anxiety", "mosque", "food_drink", "illness_ruqyah"] as const;

/** Uses existing collections and routing; no duplicate devotional content. */
export function SituationalShortcuts({
  language,
  onOpen,
  onGlass = false,
}: {
  language: AppLanguage;
  onOpen: (category: CategoryId) => void;
  onGlass?: boolean;
}) {
  const titleId = useId();
  const [showAll, setShowAll] = useState(false);
  return (
    <section
      aria-labelledby={titleId}
      className={`home-shortcuts rounded-3xl border px-4 py-3 text-foreground ${onGlass ? "hero-glass home-glass-surface" : "border-border bg-card shadow-raised"}`}
      data-testid="situational-shortcuts"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id={titleId} className="text-subtitle font-extrabold">
            {t(language, "home.situationalTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">{t(language, "home.chooseSituation")}</p>
        </div>
        <button
          type="button"
          aria-expanded={showAll}
          aria-controls={`${titleId}-links`}
          onClick={() => setShowAll((value) => !value)}
          className="min-h-11 rounded-xl px-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {t(language, showAll ? "settings.showFewerShortcuts" : "reader.viewAll")}
        </button>
      </div>
      <div id={`${titleId}-links`} className="home-shortcuts-grid mt-2 grid gap-3">
        {(showAll ? QUICK_CATEGORIES : QUICK_CATEGORIES.slice(0, 3)).map((id) => {
          const Icon = SHORTCUT_ICONS[id];
          const category = CATEGORIES.find((item) => item.id === id)!;
          return (
            <a
              key={id}
              aria-label={
                id === "food_drink"
                  ? t(language, SHORTCUT_LABELS[id])
                  : language === "ar"
                    ? category.nameArabic
                    : category.name
              }
              aria-describedby={titleId + id}
              title={language === "ar" ? category.nameArabic : category.name}
              href={routeToHash({ view: "reader", categoryId: id, index: 0 })!}
              className={`${onGlass ? "home-glass-inset" : "bg-card hover:bg-muted"} flex min-h-[44px] items-center gap-3 rounded-2xl border border-border p-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-[3px] ${onGlass ? "focus-visible:ring-on-media" : "focus-visible:ring-ring"}`}
              onClick={(event) => {
                if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
                event.preventDefault();
                onOpen(id);
              }}
            >
              <span className="control-cue flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="block font-bold">{t(language, SHORTCUT_LABELS[id])}</span>
                <span
                  id={titleId + id}
                  className="mt-1 block text-xs font-normal leading-relaxed text-muted-foreground"
                >
                  {t(language, `${SHORTCUT_LABELS[id]}Description` as const)}
                </span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
