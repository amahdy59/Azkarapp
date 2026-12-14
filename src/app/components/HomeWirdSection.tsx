import { CategoryDiscoveryImage } from "./CategoryDiscoveryImage";
import { homeArtworkUrl } from "./azkar-backgrounds";
import { BookOpen, Calendar, Check, ChevronNext, Info, MoonStar, Sunrise, Sunset } from "./icons";
import { formatNumerals, formatRatio } from "../formatting";
import { THIMAR_PER_ROUTINE, TOTAL_DAILY_THIMAR } from "../oasis/oasisModel";
import { t } from "../i18n";
import type { AppLanguage, CategoryId, ThemeMode, WirdProgressStyle } from "../types";
import type { GardenSummary } from "../progress";
import type { QuranWirdTile } from "./ProgressViews";
import "./home-wird.css";
import { IconProgressRing } from "./IconProgressRing";
import { homeWirdProgress } from "../i18n/homeWird";
import { progressFillStyle } from "./progressFillStyle";

const ROUTINES = [
  { id: "morning", label: "progress.morningAzkar", Icon: Sunrise },
  { id: "evening", label: "progress.eveningAzkar", Icon: Sunset },
  { id: "before_sleep", label: "progress.sleepAzkar", Icon: MoonStar },
] as const;

/** Home-only presentation; all completion and reading actions remain owned by the screen. */
export function HomeWirdSection({
  summary,
  language,
  onSelectCategory,
  onOpenWirdBenefits,
  quranWird,
  recommendedCategoryId,
  themeMode = "light",
  showImages = false,
  onGlass = false,
  routineProgress,
  progressStyle = "ring",
}: {
  summary: GardenSummary;
  language: AppLanguage;
  onSelectCategory: (category: CategoryId) => void;
  onOpenWirdBenefits?: () => void;
  quranWird: QuranWirdTile;
  themeMode?: ThemeMode;
  showImages?: boolean;
  recommendedCategoryId?: CategoryId;
  onGlass?: boolean;
  routineProgress: Record<"morning" | "evening" | "before_sleep", { done: number; total: number }>;
  progressStyle?: WirdProgressStyle;
}) {
  const items = [
    ...ROUTINES.map(({ id, label, Icon }) => ({
      id,
      name: t(language, label),
      Icon,

      complete: summary.today.completedCategories.includes(id),
      progress: {
        value: summary.today.completedCategories.includes(id) ? routineProgress[id].total : routineProgress[id].done,
        max: routineProgress[id].total,
      },
      status:
        !summary.today.completedCategories.includes(id) && routineProgress[id].done > 0
          ? homeWirdProgress(language, {
              done: formatNumerals(routineProgress[id].done, language),
              total: formatNumerals(routineProgress[id].total, language),
            })
          : t(
              language,
              summary.today.completedCategories.includes(id) ? "progress.completed" : "progress.notCompleted",
            ),
      onPress: () => onSelectCategory(id),
    })),
    {
      id: "quran",
      name: t(language, "mushaf.wirdTitle"),
      Icon: BookOpen,

      complete: quranWird.complete,
      progress: quranWird.active
        ? { value: quranWird.complete ? quranWird.goal : quranWird.progress, max: quranWird.goal }
        : undefined,
      status: quranWird.complete
        ? t(language, "progress.completed")
        : quranWird.active
          ? t(language, "mushaf.wirdProgress", {
              read: formatNumerals(quranWird.progress, language),
              goal: formatNumerals(quranWird.goal, language),
            })
          : t(language, "mushaf.freeReadingActive"),
      onPress: quranWird.onPress,
    },
  ];
  const completedCount = items.filter((item) => item.complete).length;
  return (
    <section
      data-testid="today-garden-card"
      className={`home-wird-section ${onGlass ? "home-glass-surface" : ""}`}
      aria-labelledby="home-wird-heading"
      data-progress-style={progressStyle}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2
          id="home-wird-heading"
          data-testid="progress-primary-heading"
          className="flex items-center gap-2 text-xl font-bold"
        >
          <Calendar size={22} aria-hidden="true" />
          {t(language, "progress.todayWird")}
        </h2>
        {onOpenWirdBenefits && (
          <button
            type="button"
            data-testid="open-wird-benefits"
            onClick={onOpenWirdBenefits}
            className="flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <Info size={20} className="control-cue" aria-hidden="true" />
            {t(language, "wirdBenefits.openCta")}
          </button>
        )}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-label font-semibold" data-testid="home-wird-summary">
        <span className="rounded-full border border-current/20 px-3 py-1.5">
          <span className="sr-only">
            {t(language, "prayerActions.completedCount", {
              count: formatNumerals(completedCount, language),
              total: formatNumerals(items.length, language),
            })}
          </span>
          <bdi aria-hidden="true">{formatRatio(completedCount, items.length, language)}</bdi>
        </span>
        <span className="rounded-full border border-current/20 px-3 py-1.5" data-testid="thimar-progress-badge">
          <span aria-hidden="true">🌱 </span>
          <bdi>
            {t(language, "progress.todayThimarProgress", {
              earned: formatNumerals(completedCount * THIMAR_PER_ROUTINE, language),
              total: formatNumerals(TOTAL_DAILY_THIMAR, language),
            })}
          </bdi>
        </span>
      </div>
      <div className="home-wird-grid">
        {items.map(({ id, name, Icon, complete, status, progress, onPress }) => (
          <button
            key={id}
            type="button"
            onClick={onPress}
            aria-label={
              id === recommendedCategoryId && !complete
                ? `${name} - ${t(language, "progress.startNow")} - ${status}`
                : `${name} - ${status}`
            }
            data-recommended-now={id === recommendedCategoryId && !complete ? "true" : undefined}
            data-testid="wird-category-card"
            data-category={id}
            data-complete={complete ? "true" : undefined}
            data-images={showImages ? "true" : "false"}
            data-card-action
            className={`home-wird-tile card-hover-surface interactive-elem group focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 ${showImages ? "home-wird-photo" : onGlass ? "hero-glass home-glass-surface" : "border border-border bg-card text-foreground"}`}
          >
            {showImages && id !== "quran" && (
              <CategoryDiscoveryImage
                imageClassName="home-wird-photo-image"
                category={id as CategoryId}
                themeMode={themeMode}
              />
            )}
            {showImages && id === "quran" && (
              <picture>
                <source
                  type="image/avif"
                  srcSet={`${homeArtworkUrl(`assets/cards/wird-quran-360.avif`)} 360w, ${homeArtworkUrl(`assets/cards/wird-quran-720.avif`)} 720w`}
                  sizes="(min-width: 1280px) 240px, 50vw"
                />
                <source
                  type="image/webp"
                  srcSet={`${homeArtworkUrl(`assets/cards/wird-quran-360.webp`)} 360w, ${homeArtworkUrl(`assets/cards/wird-quran-720.webp`)} 720w`}
                  sizes="(min-width: 1280px) 240px, 50vw"
                />
                <img
                  src={`${import.meta.env.BASE_URL}assets/cards/wird-quran-720.webp`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    event.currentTarget.hidden = true;
                  }}
                  className="home-wird-photo-image"
                />
              </picture>
            )}
            {complete && (
              <span className="home-wird-completed-badge" aria-hidden="true">
                <Check size={16} strokeWidth={3} />
              </span>
            )}
            <div
              className={`home-wird-caption ${showImages ? `home-wird-photo-caption ${onGlass ? "" : "home-wird-photo-solid"}` : ""}`}
            >
              <div className="home-wird-icon-row">
                {progress && progressStyle === "ring" ? (
                  <IconProgressRing value={progress.value} max={progress.max}>
                    <Icon size={20} aria-hidden="true" />
                  </IconProgressRing>
                ) : (
                  <div className="home-wird-plain-icon" aria-hidden="true">
                    <Icon
                      size={28}
                      className={`control-cue card-hover-cue ${onGlass || showImages ? "text-on-media-accent" : "text-primary"}`}
                      aria-hidden="true"
                    />
                  </div>
                )}
                <span className="home-wird-next-cue" aria-hidden="true">
                  <ChevronNext size={18} className="control-cue" data-rtl-flip />
                </span>
              </div>
              <span className="flex w-full min-w-0 items-center justify-between gap-2">
                <span className="flex min-w-0 flex-col gap-2">
                  <span className="text-base font-bold">{name}</span>
                  <span className="text-sm text-muted-foreground">{status}</span>
                </span>
              </span>
              {progress && progressStyle === "line" && (
                <div
                  className="home-wird-progress-line"
                  aria-hidden="true"
                  data-progress={progress.max > 0 ? Math.max(0, Math.min(1, progress.value / progress.max)) : 0}
                >
                  <div
                    className="home-wird-progress-line-fill progress-fill-transform"
                    style={progressFillStyle(progress.max > 0 ? progress.value / progress.max : 0)}
                  />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
