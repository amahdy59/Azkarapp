import { saveFinishedReading } from "../finishedReading";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AppLanguage,
  CategoryId,
  DailyCollectionCompletion,
  RoutineCategoryId,
  RoutineMode,
  View,
} from "../types";
import type { NavTab } from "../components/LayoutShells";
import { MAX_STORED_SESSIONS, type StoredSession } from "../state";
import { getAzkarForMode, getAzkarForPrayer, isRoutineCategory } from "../content/azkarCore";
import { isPrayerName } from "../content/prayerTimes";
import {
  getFirstIncompleteZikrIndex,
  SITUATIONAL_SESSION_CATEGORY_IDS,
  getNextIncompleteIndex,
  getNextIncompleteZikrIndex,
  recordDailyCollectionCompletion,
  getEffectiveCompletedForSubcategory,
  prefixZikrId,
  type GrowthEvent,
} from "../progress";
import { isLongSurah } from "../content/mushafPages";
import { t } from "../i18n";
import { isTrackedRoutine } from "../zikrHistory";

export function useSessionHandlers({
  activeCat,
  activeRoutineMode,
  setActiveCat,
  activeSubCategory,
  setActiveSubCategory,
  activeIdx: _activeIdx,
  setActiveIdx,
  completed,
  setCompleted,
  dailyCompletions,
  setDailyCompletions,
  onAfterPrayerCompleted,
  setLastGrowthEvent,
  setSessions,
  setSavedZikrIds,
  progressDayStartHour,
  selectedLang,
  routineModes,
  setRoutineModes,
  push,
  pop,
  replace,
  view,
  setView,
  setActiveTab,
  showConfirm,
  onResetPartialCounts,
  onResetSurahPages,
  onRecordZikrDay,
}: {
  activeCat: CategoryId;
  /** Current reading context can differ from the saved preference for a shared link. */
  activeRoutineMode?: RoutineMode;
  setActiveCat: (cat: CategoryId) => void;
  activeSubCategory?: string;
  setActiveSubCategory: (subCat?: string) => void;
  activeIdx: number;
  setActiveIdx: React.Dispatch<React.SetStateAction<number>>;
  completed: Record<CategoryId, Set<string>>;
  setCompleted: React.Dispatch<React.SetStateAction<Record<CategoryId, Set<string>>>>;
  dailyCompletions: DailyCollectionCompletion[];
  setDailyCompletions: (records: DailyCollectionCompletion[]) => void;
  /**
   * Reading a prayer's azkar to the end is the strongest possible evidence
   * that they were read, so it records the tracking too.
   *
   * The two lived apart: the prayer card's "adhkar" checkbox came from
   * `prayerTracking` while the after-prayer dots came from `dailyCompletions`,
   * and neither wrote the other. A reader who opened Fajr's azkar from the card
   * and finished them came back to an unticked box and had to say so a second
   * time by hand. Only this direction is inferred — ticking the box is a
   * self-report and does not claim the collection was read.
   */
  onAfterPrayerCompleted?: (prayer: string) => void;
  setLastGrowthEvent: (event: GrowthEvent | null) => void;
  setSessions: React.Dispatch<React.SetStateAction<StoredSession[]>>;
  setSavedZikrIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  progressDayStartHour: number;
  selectedLang: AppLanguage;
  routineModes: Record<RoutineCategoryId, RoutineMode>;
  setRoutineModes: React.Dispatch<React.SetStateAction<Record<RoutineCategoryId, RoutineMode>>>;
  push: (to: View) => void;
  pop: () => void;
  replace?: (to: View) => void;
  view?: View;
  setView: (view: View) => void;
  setActiveTab: (tab: NavTab) => void;
  showConfirm: (
    title: string,
    description: string,
    confirmLabel: string,
    cancelLabel: string,
    onConfirm: () => void | Promise<void>,
    destructive?: boolean,
  ) => void;
  onResetPartialCounts?: (ids: string[]) => void;
  onResetSurahPages?: (ids: string[]) => void;
  onRecordZikrDay?: (category: "morning" | "evening" | "before_sleep", offered: string[], completed: string[]) => void;
}) {
  const readerOpenedFromCategoryRef = useRef(false);
  const [sessionStart, setSessionStart] = useState(Date.now());
  const [isRepeatSession, setIsRepeatSession] = useState(false);
  const [repeatCompleted, setRepeatCompleted] = useState<Set<number>>(() => new Set());
  const modeFor = (catId: CategoryId): RoutineMode =>
    catId === activeCat && activeRoutineMode
      ? activeRoutineMode
      : isRoutineCategory(catId)
        ? routineModes[catId]
        : "complete";
  const readingContext = `${activeCat}:${activeSubCategory ?? ""}:${modeFor(activeCat)}`;
  const latestReadingContext = useRef(readingContext);
  latestReadingContext.current = readingContext;
  const sessionAzkar = (
    catId: CategoryId,
    mode = modeFor(catId),
    subCat = catId === activeCat ? activeSubCategory : undefined,
  ) =>
    catId === "after_prayer" && isPrayerName(subCat) ? getAzkarForPrayer(subCat, mode) : getAzkarForMode(catId, mode);
  const historyCallback = useRef(onRecordZikrDay);
  historyCallback.current = onRecordZikrDay;
  const offeredKey = isTrackedRoutine(activeCat)
    ? sessionAzkar(activeCat)
        .filter((item) => !item.isCollectionIntroduction)
        .map((item) => item.id)
        .join("|")
    : "";
  // Direct links and browser Back enter the reader without openReader.
  useEffect(() => {
    if (view === "reader" && isTrackedRoutine(activeCat) && offeredKey) {
      historyCallback.current?.(activeCat, offeredKey.split("|"), []);
    }
  }, [view, activeCat, offeredKey]);

  const handleResetCategory = (catId: CategoryId, subCat?: string) => {
    showConfirm(
      t(selectedLang, "category.resetConfirmTitle"),
      t(selectedLang, "category.resetConfirm"),
      t(selectedLang, "common.reset"),
      t(selectedLang, "common.cancel"),
      () => {
        onResetPartialCounts?.(
          sessionAzkar(catId, "complete", subCat).map((zikr) => prefixZikrId(catId, zikr.id, subCat)),
        );
        const surahIds = sessionAzkar(catId, "complete", subCat)
          .filter(isLongSurah)
          .map((zikr) => zikr.id);
        if (surahIds.length > 0) {
          onResetSurahPages?.(surahIds);
        }
        setCompleted((prev) => {
          const next = { ...prev };
          if (catId === "after_prayer" && subCat) {
            next[catId] = new Set([...next[catId]].filter((id) => !id.startsWith(`${subCat}:`)));
          } else {
            next[catId] = new Set();
          }
          return next;
        });
      },
      true,
    );
  };

  const openCategory = (catId: CategoryId, subCat?: string) => {
    setIsRepeatSession(false);
    setRepeatCompleted(new Set());
    readerOpenedFromCategoryRef.current = false;
    setActiveTab("azkar");
    resumeCategory(catId, subCat);
  };

  const openReader = (catId: CategoryId, i: number, modeOverride?: RoutineMode, subCat?: string) => {
    if (modeOverride && isRoutineCategory(catId)) {
      setRoutineModes((previous) => ({ ...previous, [catId]: modeOverride }));
    }
    readerOpenedFromCategoryRef.current = view === "category" && activeCat === catId;
    setActiveCat(catId);
    setActiveSubCategory(subCat);
    setActiveIdx(i);
    setSessionStart(Date.now());
    push("reader");
  };

  const resumeCategory = (catId: CategoryId, subCat?: string) => {
    const nextIndex = getFirstIncompleteZikrIndex(
      sessionAzkar(catId, modeFor(catId), subCat),
      getEffectiveCompletedForSubcategory(completed, catId, subCat),
    );
    openReader(catId, nextIndex ?? 0, undefined, subCat);
  };

  const repeatCategory = (catId: CategoryId, subCat?: string) => {
    setIsRepeatSession(true);
    setRepeatCompleted(new Set());
    const surahIds = sessionAzkar(catId, modeFor(catId), subCat)
      .filter(isLongSurah)
      .map((zikr) => zikr.id);
    if (surahIds.length > 0) {
      onResetSurahPages?.(surahIds);
    }
    openReader(catId, 0, undefined, subCat);
  };

  // A new situational session replaces its current tally, never its history.
  const startNewSession = (catId: CategoryId) => {
    if (!SITUATIONAL_SESSION_CATEGORY_IDS.includes(catId)) return;
    const azkar = sessionAzkar(catId, "complete", undefined);
    onResetPartialCounts?.(azkar.map((zikr) => prefixZikrId(catId, zikr.id)));
    const surahIds = azkar.filter(isLongSurah).map((zikr) => zikr.id);
    if (surahIds.length) onResetSurahPages?.(surahIds);
    setCompleted((previous) => ({ ...previous, [catId]: new Set() }));
    setIsRepeatSession(false);
    setRepeatCompleted(new Set());
    setActiveCat(catId);
    setActiveSubCategory(undefined);
    setActiveIdx(0);
    setSessionStart(Date.now());
    readerOpenedFromCategoryRef.current = false;
    setView("reader");
  };

  const leaveReader = () => {
    setIsRepeatSession(false);
    setRepeatCompleted(new Set());
    readerOpenedFromCategoryRef.current = false;
    pop();
  };

  const viewAllAzkar = (catId: CategoryId = activeCat, subCat: string | undefined = activeSubCategory) => {
    setIsRepeatSession(false);
    setRepeatCompleted(new Set());
    setActiveTab("azkar");
    setActiveCat(catId);
    if (subCat !== undefined) {
      setActiveSubCategory(subCat);
    }
    if (readerOpenedFromCategoryRef.current) {
      readerOpenedFromCategoryRef.current = false;
      pop();
    } else if (replace) {
      replace("category");
    } else {
      push("category");
    }
  };

  const toggleSavedZikr = useCallback(
    (zikrId: string) => {
      setSavedZikrIds((previous) => {
        const next = new Set(previous);
        if (next.has(zikrId)) {
          next.delete(zikrId);
        } else {
          next.add(zikrId);
        }
        return next;
      });
    },
    [setSavedZikrIds],
  );

  const markComplete = (idx: number) => {
    const azkar = sessionAzkar(activeCat);
    const zikrId = azkar[idx]?.id;
    if (!zikrId) {
      return;
    }
    if (isTrackedRoutine(activeCat)) {
      onRecordZikrDay?.(
        activeCat,
        azkar.filter((item) => !item.isCollectionIntroduction).map((item) => item.id),
        [zikrId],
      );
    }
    const effectiveCompleted = new Set(getEffectiveCompletedForSubcategory(completed, activeCat, activeSubCategory));
    const canonicalCollectionWasAlreadyComplete = azkar.every((zikr) => effectiveCompleted.has(zikr.id));

    if (isRepeatSession) {
      const effectiveProgress = new Set(repeatCompleted);
      effectiveProgress.add(idx);
      setRepeatCompleted((previous) => new Set(previous).add(idx));
      if (
        canonicalCollectionWasAlreadyComplete ||
        getNextIncompleteIndex(azkar.length, effectiveProgress, idx) !== null
      ) {
        return;
      }
    } else {
      const prefixedId = prefixZikrId(activeCat, zikrId, activeSubCategory);
      effectiveCompleted.add(zikrId); // Optimistically add for getNextIncompleteZikrIndex

      setCompleted((prev) => {
        const updated = new Set(prev[activeCat]);
        updated.add(prefixedId);
        return { ...prev, [activeCat]: updated };
      });
      if (
        canonicalCollectionWasAlreadyComplete ||
        getNextIncompleteZikrIndex(azkar, effectiveCompleted, idx) !== null
      ) {
        return;
      }
    }

    const completedAt = new Date();
    const completionLevel = modeFor(activeCat);
    const growth = recordDailyCollectionCompletion(
      dailyCompletions,
      activeCat,
      completedAt,
      progressDayStartHour,
      completionLevel,
      activeSubCategory,
    );
    setDailyCompletions(growth.records);
    if (activeCat === "after_prayer" && activeSubCategory) onAfterPrayerCompleted?.(activeSubCategory);
    setLastGrowthEvent(growth.event);
    setSessions((prev) =>
      [
        {
          id: `${activeCat}-${completedAt.getTime()}`,
          category: activeCat,
          completedAt: completedAt.toISOString(),
          completedCount: azkar.length,
          totalCount: azkar.length,
          durationSeconds: Math.max(1, Math.round((Date.now() - sessionStart) / 1000)),
          isComplete: true,
          completionLevel,
        },
        ...prev,
      ].slice(0, MAX_STORED_SESSIONS),
    );

    if (activeCat === "after_prayer") {
      // With independent tracking per prayer, we no longer wipe the entire after_prayer completions!
      // The progress logic will know it's complete via `dailyCompletions`
    }
  };

  const toggleZikrCompletion = (
    catId: CategoryId,
    idx: number,
    subCategory = catId === activeCat ? activeSubCategory : undefined,
    mode = modeFor(catId),
  ) => {
    const azkar = sessionAzkar(catId, mode, subCategory);
    const zikrId = azkar[idx]?.id;
    if (!zikrId) {
      return;
    }
    const prefixedId = prefixZikrId(catId, zikrId, subCategory);
    const setForCat = new Set(completed[catId] ?? new Set());
    const wasCompleted = setForCat.has(prefixedId);
    if (!wasCompleted && isTrackedRoutine(catId)) {
      onRecordZikrDay?.(
        catId,
        azkar.filter((item) => !item.isCollectionIntroduction).map((item) => item.id),
        [zikrId],
      );
    }

    if (wasCompleted) {
      setForCat.delete(prefixedId);
    } else {
      setForCat.add(prefixedId);
    }

    setCompleted((prev) => ({
      ...prev,
      [catId]: setForCat,
    }));

    // Re-check completion using getEffectiveCompletedForSubcategory to see if the whole thing is done
    const effectiveNow = new Set(getEffectiveCompletedForSubcategory(completed, catId, subCategory));
    if (!wasCompleted) effectiveNow.add(zikrId);
    else effectiveNow.delete(zikrId);

    if (!wasCompleted && azkar.every((zikr) => effectiveNow.has(zikr.id))) {
      const completedAt = new Date();
      const growth = recordDailyCollectionCompletion(
        dailyCompletions,
        catId,
        completedAt,
        progressDayStartHour,
        mode,
        subCategory,
      );
      setDailyCompletions(growth.records);
      if (catId === "after_prayer" && subCategory) onAfterPrayerCompleted?.(subCategory);
      setLastGrowthEvent(growth.event);
    }
  };

  /** A native session can deliver several natural endings after suspension.
   * Apply them as one additive update; repeated snapshots must never toggle
   * saved completion off or overwrite another ending in the same React batch. */
  const completeAudioEntries = (
    catId: CategoryId,
    ids: readonly string[],
    subCategory?: string,
    mode = modeFor(catId),
  ) => {
    const azkar = sessionAzkar(catId, mode, subCategory);
    const allowed = new Set(azkar.map((zikr) => zikr.id));
    const incoming = [...new Set(ids)].filter((id) => allowed.has(id));
    if (!incoming.length) return;
    const effectiveBefore = getEffectiveCompletedForSubcategory(completed, catId, subCategory);
    const effectiveNow = new Set([...effectiveBefore, ...incoming]);
    setCompleted((previous) => ({
      ...previous,
      [catId]: new Set([...(previous[catId] ?? []), ...incoming.map((id) => prefixZikrId(catId, id, subCategory))]),
    }));
    if (isTrackedRoutine(catId))
      onRecordZikrDay?.(
        catId,
        azkar.filter((item) => !item.isCollectionIntroduction).map((item) => item.id),
        incoming,
      );
    if (!azkar.every((zikr) => effectiveBefore.has(zikr.id)) && azkar.every((zikr) => effectiveNow.has(zikr.id))) {
      const growth = recordDailyCollectionCompletion(
        dailyCompletions,
        catId,
        new Date(),
        progressDayStartHour,
        mode,
        subCategory,
      );
      setDailyCompletions(growth.records);
      if (catId === "after_prayer" && subCategory) onAfterPrayerCompleted?.(subCategory);
      setLastGrowthEvent(growth.event);
    }
  };

  const advanceAfterCompletion = (idx: number) => {
    // The counter advances after a short delay. A routine or collection change
    // must invalidate callbacks that were scheduled against the previous list.
    if (latestReadingContext.current !== readingContext) return;
    const azkar = sessionAzkar(activeCat);
    const zikrId = azkar[idx]?.id;
    if (!zikrId) {
      pop();
      return;
    }
    const effectiveCompleted = new Set(getEffectiveCompletedForSubcategory(completed, activeCat, activeSubCategory));
    const canonicalCollectionWasAlreadyComplete = azkar.every((zikr) => effectiveCompleted.has(zikr.id));
    if (!isRepeatSession && canonicalCollectionWasAlreadyComplete) {
      pop();
      return;
    }

    const nextIncomplete = isRepeatSession
      ? getNextIncompleteIndex(azkar.length, new Set(repeatCompleted).add(idx), idx)
      : getNextIncompleteZikrIndex(azkar, effectiveCompleted.add(zikrId), idx);

    if (nextIncomplete !== null) {
      setActiveIdx(nextIncomplete);
    } else {
      setIsRepeatSession(false);
      setRepeatCompleted(new Set());
      // Store the finished reading on its own history entry so a reload or Back
      // restores the same result, including repeats that add no history record.
      saveFinishedReading({
        category: activeCat,
        prayer: isPrayerName(activeSubCategory) ? activeSubCategory : undefined,
        level: modeFor(activeCat),
        startedAt: sessionStart,
        finishedAt: Date.now(),
        repeat: isRepeatSession,
      });
      setView("completion");
    }
  };

  const goHome = () => {
    readerOpenedFromCategoryRef.current = false;
    setView("home");
    setActiveTab("home");
  };

  return {
    sessionStart,
    isRepeatSession,
    repeatCompleted,
    handleResetCategory,
    openCategory,
    openReader,
    resumeCategory,
    repeatCategory,
    startNewSession,
    leaveReader,
    viewAllAzkar,
    toggleSavedZikr,
    markComplete,
    toggleZikrCompletion,
    completeAudioEntries,
    advanceAfterCompletion,
    goHome,
  };
}
