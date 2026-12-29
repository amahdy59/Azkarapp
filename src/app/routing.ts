/**
 * Hash-based routing.
 *
 * The app previously wrote `?view=<name>` for every navigation but only read
 * three of those names back on load, so most URLs it produced were unusable:
 * refreshing `?view=progress` landed on Home. Hash routes work unchanged on
 * GitHub Pages (no server rewrite needed), so they are the format used here.
 *
 * Onboarding and auth views are deliberately absent from the table below. They
 * are steps in a flow gated by stored state, not destinations someone should be
 * able to link into — `routeToHash` returns null for them and the URL is left
 * alone. The one exception is the OAuth return, which arrives as the query
 * parameter `?view=auth-callback` because the provider redirect is configured
 * that way in `getAuthCallbackUrl`; `parseLocation` still honours it.
 */

import { CATEGORIES } from "./content/categories";

import { isPrayerName } from "./content/prayerTimes";
import type { CategoryId, PrayerName, RoutineMode, View } from "./types";
import type { LearningResourceId } from "./learning/types";
import { isWorshipGuide, isWorshipStage, type WorshipGuideId } from "./learning/worshipIdentity";
import { evidenceMatchesDestination } from "./notificationEvidenceRoute";

export type LibraryRouteSection = "collections" | "saved";
export type ProgressRoutePeriod = "day" | "week" | "month" | "year" | "last30";
export type ProgressAchievementId = "reading" | "juz" | "morning" | "evening" | "practice" | "recall";
export type SettingsRoutePanel =
  | "root"
  | "appearance"
  | "prayer"
  | "reading"
  | "audio"
  | "accessibility"
  | "downloads"
  | "location"
  | "notifications"
  | "progress"
  | "account-data"
  | "help"
  | "legal"
  | "sources"
  | "whats-new"
  | "about";

export interface RouteState {
  view: View;
  /** The prayer a `prayer` route names. */
  prayer?: PrayerName;
  categoryId?: CategoryId;
  /** Zero-based index into the collection; the URL shows it one-based. */
  index?: number;
  query?: string;
  page?: number;
  librarySection?: LibraryRouteSection;
  learningResourceId?: LearningResourceId;
  learningUnitId?: string;
  learningLanguage?: "ar" | "en";
  guideId?: WorshipGuideId;
  guideStageId?: string;
  progressPeriod?: ProgressRoutePeriod;
  progressAchievement?: ProgressAchievementId;
  settingsPanel?: SettingsRoutePanel;
  /** Temporary reading context for shared links; never a persisted preference. */
  routineMode?: RoutineMode;
  subCategory?: PrayerName;
  /** Transient delivered-notification evidence context; never persisted in the route. */
  notificationEvidenceId?: string;
}

/** Views that map to a stable, linkable path. */
const VIEW_PATHS = {
  khatmah_overview: "/quran-wird",
  khatmah: "/quran",
  wird_benefits: "/quran-wird/benefits",
  home: "/home",
  more: "/more",
  learn: "/learn",
  daily_hadith: "/learn/daily-hadith",
  nawawi: "/learn/nawawi",
  qibla: "/qibla",
  library: "/azkar",
  progress: "/progress",
  settings: "/settings",
  benefits: "/benefits",
  friday: "/friday",
  friday_salawat: "/friday/salawat",
  custom_counter: "/counter",
  completion: "/completion",
} as const satisfies Partial<Record<View, string>>;

const PATH_VIEWS = new Map<string, View>(Object.entries(VIEW_PATHS).map(([view, path]) => [path, view as View]));

/** `before_sleep` reads better in a URL as `before-sleep`. */
export function categorySlug(categoryId: CategoryId): string {
  return categoryId.replace(/_/g, "-");
}

function categoryFromSlug(slug: string): CategoryId | undefined {
  return CATEGORIES.find((category) => categorySlug(category.id) === slug)?.id;
}

/**
 * Builds the hash for a route, or null when the view should not appear in the
 * URL at all (onboarding and auth steps).
 */
export function routeToHash(route: RouteState): string | null {
  const {
    view,
    categoryId,
    index,
    query,
    page,
    prayer,
    librarySection,
    progressPeriod,
    progressAchievement,
    settingsPanel,
  } = route;
  const context = new URLSearchParams();
  if (route.routineMode) context.set("mode", route.routineMode);
  if (categoryId === "after_prayer" && route.subCategory) context.set("prayer", route.subCategory);
  if (route.notificationEvidenceId) context.set("evidence", route.notificationEvidenceId);
  const suffix = context.size ? `?${context}` : "";

  if (view === "library") return librarySection === "saved" ? "#/azkar/saved" : "#/azkar";
  if (view === "learning_guide" && route.guideId) {
    return `#/learn/guides/${route.guideId}${route.guideStageId ? `/${route.guideStageId}` : ""}`;
  }
  if (view === "learning_reader" && route.learningResourceId) {
    return `#/learn/${route.learningResourceId}${route.learningUnitId ? `/${route.learningUnitId}` : ""}${route.learningLanguage === "en" ? "?lang=en" : ""}`;
  }
  if (view === "progress")
    return `#/progress${progressPeriod ? `/${progressPeriod}` : ""}${progressAchievement ? `/${progressAchievement}` : ""}`;
  if (view === "settings")
    return `${settingsPanel && settingsPanel !== "root" ? `#/settings/${settingsPanel}` : "#/settings"}${suffix}`;

  if (view === "category" && categoryId) {
    return `#/azkar/${categorySlug(categoryId)}${suffix}`;
  }

  if (view === "reader" && categoryId) {
    // One-based so the URL matches how the reader labels the zikr on screen.
    return `#/azkar/${categorySlug(categoryId)}/${(index ?? 0) + 1}${suffix}`;
  }

  if (view === "prayer" && prayer) {
    return `#/prayer/${prayer}${suffix}`;
  }

  if (view === "khatmah") {
    return page && page >= 1 ? `#/quran/${page}` : "#/quran";
  }

  if (view === "khatmah_overview") {
    return "#/quran-wird";
  }

  if (view === "wird_benefits") {
    return "#/quran-wird/benefits";
  }

  if (view === "search") {
    const trimmed = query?.trim();
    return trimmed ? `#/search/${encodeURIComponent(trimmed)}` : "#/search";
  }

  const path = VIEW_PATHS[view as keyof typeof VIEW_PATHS];
  return path ? `#${path}${suffix}` : null;
}

/** Parses a hash such as `#/azkar/morning/5` or `#/quran/50`. Returns null when unrecognised. */
function parseHashBase(hash: string): RouteState | null {
  const [raw = "", contextQuery = ""] = hash.replace(/^#/, "").split("?");
  const contextParams = new URLSearchParams(contextQuery);
  const mode = contextParams.get("mode");
  const prayerContext = contextParams.get("prayer") ?? undefined;
  if (!raw || raw === "/") return null;

  const path = raw.startsWith("/") ? raw : `/${raw}`;
  const segments = path.split("/").filter(Boolean);

  if (path === "/learn/nawawi") return { view: "nawawi" };
  if (path === "/learn/daily-hadith") return { view: "daily_hadith" };
  if (segments[0] === "learn" && segments[1] === "guides") {
    const guideId = segments[2];
    if (!isWorshipGuide(guideId) || segments.length > 4 || (segments[3] && !isWorshipStage(guideId, segments[3])))
      return null;
    return { view: "learning_guide", guideId, ...(segments[3] ? { guideStageId: segments[3] } : {}) };
  }
  if (segments[0] === "learn" && segments.length >= 2) {
    const resourceId = segments[1];
    if (
      resourceId !== "al-mukhtar" &&
      resourceId !== "dalil-al-mutamir" &&
      resourceId !== "al-wird-an-nabawi" &&
      resourceId !== "dalil-al-mutamir-full"
    )
      return null;
    if (segments.length > 3 || (segments[2] && !/^p-[1-9]\d{0,3}$/.test(segments[2]))) return null;
    const contentLanguage = contextParams.get("lang");
    if (contentLanguage && contentLanguage !== "ar" && contentLanguage !== "en") return null;
    return {
      view: "learning_reader",
      learningResourceId: resourceId,
      ...(contentLanguage === "en" ? { learningLanguage: "en" as const } : {}),
      ...(segments[2] ? { learningUnitId: segments[2] } : {}),
    };
  }

  if (segments[0] === "azkar" && segments[1] === "saved" && segments.length === 2) {
    return { view: "library", librarySection: "saved" };
  }

  if (segments[0] === "progress" && (segments.length === 2 || segments.length === 3)) {
    const period = segments[1];
    const achievement = segments[2];
    const achievementIds = ["reading", "juz", "morning", "evening", "practice", "recall"] as const;
    if (achievement && !achievementIds.includes(achievement as (typeof achievementIds)[number])) return null;
    return period === "day" || period === "week" || period === "month" || period === "year" || period === "last30"
      ? {
          view: "progress",
          progressPeriod: period,
          ...(achievement && achievementIds.includes(achievement as (typeof achievementIds)[number])
            ? { progressAchievement: achievement as (typeof achievementIds)[number] }
            : {}),
        }
      : null;
  }

  if (segments[0] === "settings" && segments.length === 2) {
    const panel = segments[1] as SettingsRoutePanel;
    const panels: readonly SettingsRoutePanel[] = [
      "appearance",
      "prayer",
      "reading",
      "audio",
      "accessibility",
      "downloads",
      "location",
      "notifications",
      "progress",
      "account-data",
      "help",
      "legal",
      "sources",
      "whats-new",
      "about",
    ];
    return panels.includes(panel) ? { view: "settings", settingsPanel: panel } : null;
  }

  if (segments[0] === "azkar" && segments.length >= 2) {
    const categoryId = categoryFromSlug(segments[1]!);
    if (!categoryId) return null;

    if (segments.length === 2) {
      return {
        view: "category",
        categoryId,
        ...(mode === "core" || mode === "complete" ? { routineMode: mode } : {}),
        ...(categoryId === "after_prayer" && isPrayerName(prayerContext) ? { subCategory: prayerContext } : {}),
      };
    }

    const oneBased = Number(segments[2]);
    if (!Number.isInteger(oneBased) || oneBased < 1) return null;
    return {
      view: "reader",
      categoryId,
      index: oneBased - 1,
      ...(mode === "core" || mode === "complete" ? { routineMode: mode } : {}),
      ...(categoryId === "after_prayer" && isPrayerName(prayerContext) ? { subCategory: prayerContext } : {}),
    };
  }

  if (segments[0] === "prayer" && segments.length >= 2) {
    const name = segments[1]!;
    return isPrayerName(name) ? { view: "prayer", prayer: name } : null;
  }

  if (segments[0] === "quran" || segments[0] === "mushaf") {
    if (segments.length >= 2) {
      if (segments[1] === "benefits") return { view: "wird_benefits" };
      const pageNum = Number(segments[1]);
      if (Number.isInteger(pageNum) && pageNum >= 1 && pageNum <= 604) {
        return { view: "khatmah", page: pageNum };
      }
    }
    return { view: "khatmah" };
  }

  if (segments[0] === "quran-wird") {
    if (segments[1] === "benefits") return { view: "wird_benefits" };
    return { view: "khatmah_overview" };
  }

  if (segments[0] === "search") {
    const query = segments[1] ? safeDecode(segments[1]) : undefined;
    return query ? { view: "search", query } : { view: "search" };
  }

  const view = PATH_VIEWS.get(`/${segments.join("/")}`);
  return view ? { view } : null;
}

/** Adds transient notification evidence without changing the canonical route shape. */
export function parseHash(hash: string): RouteState | null {
  const route = parseHashBase(hash);
  if (!route) return null;
  const query = hash.includes("?") ? hash.slice(hash.indexOf("?") + 1) : "";
  const params = new URLSearchParams(query);
  const evidenceValues = params.getAll("evidence");
  if (evidenceValues.length > 1) return null;
  const evidence = evidenceValues[0];
  if (evidence !== undefined && !evidenceMatchesDestination(hash, evidence)) return null;
  return evidence ? { ...route, notificationEvidenceId: evidence } : route;
}

function safeDecode(value: string): string | undefined {
  try {
    return decodeURIComponent(value).trim() || undefined;
  } catch {
    return undefined;
  }
}

/**
 * Resolves the route for a full location, preferring the hash and falling back
 * to the legacy `?view=` parameter so existing links and the OAuth redirect
 * keep working.
 */
export function parseLocation(search: string, hash: string): RouteState | null {
  const params = new URLSearchParams(search);
  const legacyView = params.get("view");
  if (legacyView === "auth-callback") {
    return { view: "auth-callback" };
  }
  if (params.has("pair")) {
    return { view: "settings" };
  }

  const fromHash = parseHash(hash);
  if (fromHash) return fromHash;

  if (legacyView && legacyView in VIEW_PATHS) {
    return { view: legacyView as View };
  }
  // `?view=friday_salawat` and friends predate the hash routes.
  if (legacyView === "custom_counter") return { view: "custom_counter" };
  if (legacyView === "friday") return { view: "friday" };
  if (legacyView === "khatmah") return { view: "khatmah" };
  if (legacyView === "khatmah_overview") return { view: "khatmah_overview" };
  if (legacyView === "wird_benefits") return { view: "wird_benefits" };

  return null;
}
