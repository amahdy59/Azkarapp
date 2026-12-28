import { useState, useRef, useCallback, useEffect } from "react";
import { flushSync } from "react-dom";
import { parseLocation, routeToHash } from "../routing";
import type {
  LibraryRouteSection,
  ProgressAchievementId,
  ProgressRoutePeriod,
  RouteState,
  SettingsRoutePanel,
} from "../routing";
import { getAzkarForMode, getAzkarForPrayer, isRoutineCategory, registerLazyCollection } from "../content/azkarCore";
import { recordDiagnosticScreen, reportError } from "../../lib/observability";
import { startSafeViewTransition } from "../utils/viewTransitions";
import type { CategoryId, PrayerName, RoutineMode, View, RoutineCategoryId } from "../types";
import { isAudioControlLocked } from "../audioControlLock";
import { isNativeAndroid } from "../native/platform";
import { dismissTopOverlay } from "./useOverlayBack";
import type { LearningResourceId } from "../learning/types";
import type { WorshipGuideId } from "../learning/worshipIdentity";

function categoryFromShortcutUrl(): CategoryId | null {
  const category = new URLSearchParams(window.location.search).get("category");
  return category === "morning" || category === "evening" || category === "before_sleep" ? category : null;
}

export function isLazyRouteCategory(categoryId: CategoryId): boolean {
  return categoryId === "comprehensive_duas" || categoryId === "friday_kahf" || categoryId === "illness_ruqyah";
}

export async function loadLazyRouteCategory(categoryId: CategoryId) {
  if (categoryId === "comprehensive_duas") {
    const { COMPREHENSIVE_DUAS } = await import("../content/comprehensiveDuas");
    registerLazyCollection(categoryId, COMPREHENSIVE_DUAS);
  } else if (categoryId === "friday_kahf") {
    const { FRIDAY_KAHF } = await import("../content/fridayKahf");
    registerLazyCollection(categoryId, FRIDAY_KAHF);
  } else if (categoryId === "illness_ruqyah") {
    await import("../content/azkar");
  }
}

export type NavTab = "home" | "quran" | "azkar" | "progress" | "settings";

export function tabForView(view: View): NavTab {
  if (view === "settings") return "settings";
  if (view === "khatmah_overview" || view === "khatmah") return "quran";
  if (view === "progress") return "progress";
  if (view === "library" || view === "category" || view === "reader") return "azkar";
  return "home";
}

interface UseAppRoutingProps {
  routineModes: Record<RoutineCategoryId, RoutineMode>;
  hasCompletedOnboarding: boolean;
  reduceMotion: boolean;
}

export function useAppRouting({ routineModes, hasCompletedOnboarding, reduceMotion }: UseAppRoutingProps) {
  const initialRoute = useRef(parseLocation(window.location.search, window.location.hash)).current;
  const initialShortcutCategory = useRef(categoryFromShortcutUrl()).current;

  const sourceContext = useCallback(
    (route: RouteState | null) =>
      route?.notificationEvidenceId
        ? {
            id: route.notificationEvidenceId,
            destination: routeToHash({ ...route, notificationEvidenceId: undefined })!.split("?")[0],
          }
        : undefined,
    [],
  );
  const [notificationContext, setNotificationContext] = useState(() => sourceContext(initialRoute));

  const [view, setView] = useState<View>(() => initialRoute?.view ?? (hasCompletedOnboarding ? "home" : "language"));
  const initialHistoryView = useRef(view).current;

  const [activeTab, setActiveTab] = useState<NavTab>(() => tabForView(initialRoute?.view ?? "home"));
  const [activeCat, setActiveCat] = useState<CategoryId>(initialRoute?.categoryId ?? "morning");
  const [activeSubCategory, setActiveSubCategory] = useState<string | undefined>(initialRoute?.subCategory);
  const [sharedContext, setSharedContext] = useState(() =>
    initialRoute?.routineMode && initialRoute.categoryId
      ? { categoryId: initialRoute.categoryId, mode: initialRoute.routineMode }
      : undefined,
  );
  const sharedRoutineMode = sharedContext?.categoryId === activeCat ? sharedContext.mode : undefined;
  const clearSharedRoutineMode = useCallback(() => setSharedContext(undefined), []);
  const setReadingRoutineMode = useCallback((categoryId: CategoryId, mode: RoutineMode) => {
    setSharedContext({ categoryId, mode });
  }, []);
  const [activeIdx, setActiveIdx] = useState(initialRoute?.index ?? 0);
  const [quranPage, setQuranPage] = useState<number | undefined>(initialRoute?.page);
  /** Which prayer the prayer screen is showing, so `#/prayer/asr` survives a reload. */
  const [activePrayer, setActivePrayer] = useState<PrayerName>(initialRoute?.prayer ?? "fajr");
  const notificationDestination = routeToHash({ view, categoryId: activeCat, prayer: activePrayer })?.split("?")[0];
  const notificationEvidenceId =
    notificationContext?.destination === notificationDestination ? notificationContext?.id : undefined;
  useEffect(() => {
    if (notificationContext && notificationContext.destination !== notificationDestination)
      setNotificationContext(undefined);
  }, [notificationContext, notificationDestination]);
  const [searchQuery, setSearchQuery] = useState(initialRoute?.query ?? "");
  const [librarySection, setLibrarySection] = useState<LibraryRouteSection>(
    initialRoute?.librarySection ?? "collections",
  );
  const [progressPeriod, setProgressPeriod] = useState<ProgressRoutePeriod>(initialRoute?.progressPeriod ?? "month");
  const [progressAchievement, setProgressAchievement] = useState<ProgressAchievementId | undefined>(
    initialRoute?.progressAchievement,
  );
  const [settingsPanel, setSettingsPanel] = useState<SettingsRoutePanel>(initialRoute?.settingsPanel ?? "root");
  const [learningResourceId, setLearningResourceId] = useState(initialRoute?.learningResourceId);
  const [learningUnitId, setLearningUnitId] = useState(initialRoute?.learningUnitId);
  const [guideId, setGuideId] = useState(initialRoute?.guideId);
  const [guideStageId, setGuideStageId] = useState(initialRoute?.guideStageId);
  const [learningLanguage, setLearningLanguage] = useState<"ar" | "en">(initialRoute?.learningLanguage ?? "ar");

  const [routeContentLoading, setRouteContentLoading] = useState(
    () =>
      initialRoute?.view === "reader" ||
      Boolean(initialRoute?.categoryId && isLazyRouteCategory(initialRoute.categoryId)),
  );
  const [routeContentError, setRouteContentError] = useState<{
    categoryId: CategoryId;
    targetView: View;
    targetIndex: number;
  } | null>(null);

  const routeLoadId = useRef(0);
  const inAppHistoryDepth = useRef(0);
  const renderedLocation = useRef({ url: window.location.href, state: window.history.state });

  const hydrateRouteCategory = useCallback(
    async (
      categoryId: CategoryId,
      targetView: View,
      targetIndex = 0,
      context?: Pick<RouteState, "routineMode" | "subCategory">,
    ) => {
      const loadId = ++routeLoadId.current;
      setRouteContentLoading(true);
      setRouteContentError(null);
      try {
        await loadLazyRouteCategory(categoryId);
        if (loadId !== routeLoadId.current) return;

        const mode =
          context?.routineMode ??
          (isRoutineCategory(categoryId) ? routineModes[categoryId as RoutineCategoryId] : "complete");
        const items =
          categoryId === "after_prayer" && context?.subCategory
            ? getAzkarForPrayer(context.subCategory, mode)
            : getAzkarForMode(categoryId, mode);
        if (targetView === "reader" && (targetIndex < 0 || targetIndex >= items.length)) {
          setActiveIdx(0);
          setView("category");
        }
        return true;
      } catch (error) {
        reportError(error, "route-content-load");
        if (loadId === routeLoadId.current) {
          setRouteContentError({ categoryId, targetView, targetIndex });
        }
        return false;
      } finally {
        if (loadId === routeLoadId.current) setRouteContentLoading(false);
      }
    },
    [routineModes],
  );

  const push = useCallback(
    (to: View) => {
      if (isAudioControlLocked()) return;
      window.history.pushState({ view: to }, "", window.location.href);
      inAppHistoryDepth.current += 1;
      const update = () => {
        flushSync(() => {
          setNotificationContext(undefined);
          setView(to);
        });
      };
      // These deferred pages own their arrival. Capturing the Mushaf while its
      // page is fitting also holds the previous screen over the new reader.
      if (to === "library" || to === "khatmah_overview" || to === "khatmah") update();
      else startSafeViewTransition(update, reduceMotion);
    },
    [reduceMotion],
  );

  const replace = useCallback(
    (to: View) => {
      if (isAudioControlLocked()) return;
      window.history.replaceState({ view: to }, "", window.location.href);
      startSafeViewTransition(
        () => {
          flushSync(() => {
            setNotificationContext(undefined);
            setView(to);
          });
        },
        reduceMotion || to === "library" || to === "khatmah_overview" || to === "khatmah",
      );
    },
    [reduceMotion],
  );

  const pop = useCallback(() => {
    if (isAudioControlLocked()) return;
    if (inAppHistoryDepth.current > 0) {
      window.history.back();
    } else {
      push("home");
    }
  }, [push]);

  useEffect(() => {
    if (initialRoute?.categoryId && (initialRoute.view === "reader" || isLazyRouteCategory(initialRoute.categoryId))) {
      void hydrateRouteCategory(initialRoute.categoryId, initialRoute.view, initialRoute.index, initialRoute);
    }
  }, [hydrateRouteCategory, initialRoute]);

  useEffect(() => {
    if (!window.history.state?.view) {
      window.history.replaceState({ view: initialHistoryView }, "", window.location.href);
    }
  }, [initialHistoryView]);

  useEffect(() => {
    const hash = routeToHash({
      view,
      notificationEvidenceId,
      categoryId: activeCat,
      index: activeIdx,
      query: searchQuery,
      page: quranPage,
      prayer: activePrayer,
      librarySection,
      progressPeriod,
      progressAchievement,
      settingsPanel,
      learningResourceId,
      learningUnitId,
      learningLanguage,
      guideId,
      guideStageId,
      routineMode: sharedRoutineMode,
      subCategory: activeCat === "after_prayer" ? (activeSubCategory as PrayerName | undefined) : undefined,
    });
    if (!hash) return;
    const completionToken =
      view === "completion" && window.location.hash.startsWith("#/completion?")
        ? new URLSearchParams(window.location.hash.split("?")[1]).get("entry")
        : null;
    const target = `${window.location.pathname}${hash}${completionToken ? `?entry=${encodeURIComponent(completionToken)}` : ""}`;
    if (`${window.location.pathname}${window.location.hash}` !== target) {
      window.history.replaceState({ view }, "", target);
    }
    recordDiagnosticScreen();
    renderedLocation.current = { url: window.location.href, state: window.history.state };
  }, [
    notificationEvidenceId,
    view,
    activeCat,
    activeIdx,
    searchQuery,
    quranPage,
    activePrayer,
    librarySection,
    progressPeriod,
    progressAchievement,
    settingsPanel,
    learningResourceId,
    learningUnitId,
    learningLanguage,
    guideId,
    guideStageId,
    sharedRoutineMode,
    activeSubCategory,
  ]);

  useEffect(() => {
    if (view !== "reader" && view !== "category" && view !== "completion") setSharedContext(undefined);
  }, [view]);

  const applyRouteFromLocation = useCallback((): boolean => {
    if (isAudioControlLocked()) {
      // Restore only this document's rendered route. Never push history entries
      // or attempt to prevent leaving the browser/operating system.
      window.history.replaceState(renderedLocation.current.state, "", renderedLocation.current.url);
      return true;
    }
    const route = parseLocation(window.location.search, window.location.hash);
    if (!route) return false;

    startSafeViewTransition(
      () => {
        flushSync(() => {
          setNotificationContext(sourceContext(route));
          setView(route.view);
          setSharedContext(
            route.categoryId && route.routineMode
              ? { categoryId: route.categoryId, mode: route.routineMode }
              : undefined,
          );
          if (route.page !== undefined) setQuranPage(route.page);
          if (route.prayer) setActivePrayer(route.prayer);
          if (route.categoryId) {
            setActiveCat(route.categoryId);
            setActiveSubCategory(route.subCategory);
            if (route.view === "reader" || isLazyRouteCategory(route.categoryId)) {
              void hydrateRouteCategory(route.categoryId, route.view, route.index, route);
            } else {
              routeLoadId.current += 1;
              setRouteContentLoading(false);
            }
          } else {
            routeLoadId.current += 1;
            setRouteContentLoading(false);
          }
          if (route.index !== undefined) setActiveIdx(route.index);
          if (route.query !== undefined) setSearchQuery(route.query);
          if (route.view === "library") setLibrarySection(route.librarySection ?? "collections");
          if (route.view === "progress") setProgressPeriod(route.progressPeriod ?? "month");
          if (route.view === "progress") setProgressAchievement(route.progressAchievement);
          if (route.view === "settings") setSettingsPanel(route.settingsPanel ?? "root");
          if (route.view === "learning_reader") {
            setLearningResourceId(route.learningResourceId);
            setLearningUnitId(route.learningUnitId);
            setLearningLanguage(route.learningLanguage ?? "ar");
          }
          if (route.view === "learning_guide") {
            setGuideId(route.guideId);
            setGuideStageId(route.guideStageId);
          }
          setActiveTab(tabForView(route.view));
        });
      },
      reduceMotion || route.view === "library" || route.view === "khatmah_overview" || route.view === "khatmah",
    );
    return true;
  }, [hydrateRouteCategory, reduceMotion, sourceContext]);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      inAppHistoryDepth.current = Math.max(0, inAppHistoryDepth.current - 1);
      if (applyRouteFromLocation()) return;
      if (e.state?.view) {
        startSafeViewTransition(
          () => {
            flushSync(() => {
              setView(e.state.view);
              setActiveTab(tabForView(e.state.view));
            });
          },
          reduceMotion || e.state.view === "khatmah",
        );
      } else {
        startSafeViewTransition(() => {
          flushSync(() => {
            setView(hasCompletedOnboarding ? "home" : "language");
          });
        }, reduceMotion);
      }
    };

    const handleHashChange = () => {
      applyRouteFromLocation();
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [applyRouteFromLocation, hasCompletedOnboarding, reduceMotion]);

  useEffect(() => {
    if (!isNativeAndroid()) return;

    let removeListener: (() => void) | undefined;
    let cancelled = false;
    void import("@capacitor/app")
      .then(({ App }) =>
        App.addListener("backButton", () => {
          if (dismissTopOverlay() || isAudioControlLocked()) return;
          if (view === "home") {
            void App.exitApp();
          } else if (inAppHistoryDepth.current > 0) {
            window.history.back();
          } else if (view === "learning_reader") {
            replace("learn");
          } else if (view === "learn") {
            replace("more");
          } else {
            setActiveTab("home");
            replace("home");
          }
        }),
      )
      .then((listener) => {
        if (cancelled) void listener.remove();
        else removeListener = () => void listener.remove();
      })
      .catch((error) => reportError(error, "android-back-navigation"));

    return () => {
      cancelled = true;
      removeListener?.();
    };
  }, [replace, view]);

  const pushRouteState = useCallback(
    (route: RouteState, update: () => void, animate = true) => {
      if (isAudioControlLocked()) return;
      const hash = routeToHash(route);
      if (!hash) return;
      const target = `${window.location.pathname}${hash}`;
      if (`${window.location.pathname}${window.location.hash}` === target) {
        update();
        return;
      }
      window.history.pushState({ view: route.view }, "", target);
      inAppHistoryDepth.current += 1;
      if (animate) startSafeViewTransition(() => flushSync(update), reduceMotion);
      else flushSync(update);
    },
    [reduceMotion],
  );

  const navigateLibrarySection = useCallback(
    (section: LibraryRouteSection) =>
      pushRouteState({ view: "library", librarySection: section }, () => setLibrarySection(section), false),
    [pushRouteState],
  );

  const navigateLearningResource = useCallback(
    (resourceId: LearningResourceId, unitId?: string, contentLanguage: "ar" | "en" = "ar") =>
      pushRouteState(
        {
          view: "learning_reader",
          learningResourceId: resourceId,
          learningUnitId: unitId,
          learningLanguage: contentLanguage,
        },
        () => {
          setLearningResourceId(resourceId);
          setLearningUnitId(unitId);
          setLearningLanguage(contentLanguage);
          setView("learning_reader");
        },
        false,
      ),
    [pushRouteState],
  );

  const navigateWorshipGuide = useCallback(
    (id: WorshipGuideId, stageId?: string) =>
      pushRouteState(
        { view: "learning_guide", guideId: id, guideStageId: stageId },
        () => {
          setGuideId(id);
          setGuideStageId(stageId);
          setView("learning_guide");
        },
        false,
      ),
    [pushRouteState],
  );
  const navigateWorshipStage = useCallback((stageId: string) => {
    if (!isAudioControlLocked()) setGuideStageId(stageId);
  }, []);

  // Section changes replace the reader's entry, so Back returns to its catalogue.
  const navigateLearningUnit = useCallback((unitId: string) => {
    if (!isAudioControlLocked()) setLearningUnitId(unitId);
  }, []);
  const navigateLearningLanguage = useCallback((contentLanguage: "ar" | "en", unitId?: string) => {
    if (isAudioControlLocked()) return;
    setLearningLanguage(contentLanguage);
    setLearningUnitId(unitId);
  }, []);

  const backLearningResource = useCallback(() => {
    if (isAudioControlLocked()) return;
    if (inAppHistoryDepth.current > 0) window.history.back();
    else replace("learn");
  }, [replace]);

  const navigateProgressPeriod = useCallback(
    (period: ProgressRoutePeriod) =>
      pushRouteState({ view: "progress", progressPeriod: period }, () => setProgressPeriod(period)),
    [pushRouteState],
  );
  const navigateProgressAchievement = useCallback(
    (achievement: ProgressAchievementId) =>
      pushRouteState({ view: "progress", progressPeriod, progressAchievement: achievement }, () =>
        setProgressAchievement(achievement),
      ),
    [pushRouteState, progressPeriod],
  );

  const navigateSettingsPanel = useCallback(
    (panel: SettingsRoutePanel) =>
      pushRouteState({ view: "settings", settingsPanel: panel }, () => {
        setSettingsPanel(panel);
        setActiveTab("settings");
        setView("settings");
      }),
    [pushRouteState],
  );

  const backSettingsPanel = useCallback(() => {
    if (isAudioControlLocked()) return;
    if (inAppHistoryDepth.current > 0) {
      window.history.back();
      return;
    }
    window.history.replaceState({ view: "settings" }, "", `${window.location.pathname}#/settings`);
    setSettingsPanel("root");
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.repeat ||
        document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]')
      )
        return;
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          (activeEl as HTMLElement).isContentEditable ||
          activeEl.getAttribute("role") === "textbox")
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        push("search");
        return;
      }

      if (
        e.key === "/" &&
        view !== "reader" &&
        view !== "learning_reader" &&
        view !== "custom_counter" &&
        view !== "friday_salawat"
      ) {
        e.preventDefault();
        push("search");
        return;
      }

      if (e.altKey) {
        if (e.key === "1") {
          e.preventDefault();
          setActiveTab("home");
          push("home");
        } else if (e.key === "2") {
          e.preventDefault();
          setActiveTab("quran");
          push("khatmah");
        } else if (e.key === "3") {
          e.preventDefault();
          setActiveTab("azkar");
          push("library");
        } else if (e.key === "4") {
          e.preventDefault();
          setActiveTab("progress");
          push("progress");
        } else if (e.key === "5") {
          e.preventDefault();
          setActiveTab("settings");
          push("settings");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [view, push]);

  useEffect(() => {
    if (view !== "home") return;
    const category = initialShortcutCategory;
    if (!category) return;
    setActiveCat(category);
    setActiveTab("azkar");
    setView("category");
  }, [initialShortcutCategory, view]);

  const handleNavTab = useCallback(
    (tab: NavTab) => {
      if (isAudioControlLocked()) return;
      setActiveTab(tab);
      if (tab === "home") {
        push("home");
      } else if (tab === "quran") {
        push("khatmah");
      } else if (tab === "azkar") {
        setLibrarySection("collections");
        push("library");
      } else if (tab === "progress") {
        setProgressPeriod("month");
        push("progress");
      } else if (tab === "settings") {
        setSettingsPanel("root");
        push("settings");
      }
    },
    [push],
  );

  return {
    notificationEvidenceId,
    view,
    setView,
    activeTab,
    setActiveTab,
    activeCat,
    setActiveCat,
    activeSubCategory,
    setActiveSubCategory,
    activePrayer,
    setActivePrayer,
    activeIdx,
    sharedRoutineMode,
    clearSharedRoutineMode,
    setReadingRoutineMode,
    setActiveIdx,
    quranPage,
    setQuranPage,
    searchQuery,
    setSearchQuery,
    librarySection,
    setLibrarySection,
    navigateLibrarySection,
    learningResourceId,
    learningUnitId,
    navigateLearningResource,
    guideId,
    guideStageId,
    navigateWorshipGuide,
    navigateWorshipStage,
    navigateLearningUnit,
    learningLanguage,
    navigateLearningLanguage,
    backLearningResource,
    progressPeriod,
    navigateProgressPeriod,
    progressAchievement,
    navigateProgressAchievement,
    settingsPanel,
    navigateSettingsPanel,
    backSettingsPanel,
    routeContentLoading,
    routeContentError,
    setRouteContentError,
    push,
    replace,
    pop,
    handleNavTab,
    hydrateRouteCategory,
  };
}
