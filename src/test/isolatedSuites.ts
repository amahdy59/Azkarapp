/**
 * Suites that must run with their own module registry.
 *
 * The remaining application suites share one registry within each worker.
 * Tooling suites run separately in Node with isolation. A shared registry
 * cannot serve two files that mock the same module differently, and it cannot
 * serve a file that asserts on the *first* use of a module-level cache — so
 * every suite that calls `vi.mock`, plus `releaseNotes.test.ts`, runs isolated.
 *
 * `isolatedSuites.test.ts` keeps this list honest: add a mock to a suite and it
 * fails until the suite is listed here.
 */
export const ISOLATED_SUITES = [
  "src/app/hooks/useNativeServices.widgets.test.tsx",
  "src/app/native/NativeAudioProvider.test.tsx",
  "src/app/native/nativeAudioPlan.test.ts",
  "src/app/hooks/useNativeCounter.test.tsx",
  "src/app/audio/audioRestoration.test.ts",
  "src/app/screens/settings/QuranRecordingDownloadsPanel.test.tsx",
  "src/app/components/FloatingAudioPlayer.test.tsx",
  "src/app/audio/audioWaveform.test.ts",
  "src/app/audio/optionalAudioResource.test.ts",
  "src/app/audio/mushafAudioDownloads.test.ts",

  // Verifies real lazy planners; unrelated shared fake timers must not stall acquisition.
  "src/app/hooks/useWorshipAudio.test.tsx",
  "src/app/native/systemBars.test.ts",
  "src/app/learning/learningAssets.test.ts",
  "src/app/learning/editorialData.test.ts",
  "src/app/learning/learningState.test.ts",
  "src/app/screens/LearningAvailability.test.tsx",
  "src/app/components/PrayerActionsCard.test.tsx",
  "src/app/content/quranReadiness.test.ts",
  "src/app/native/liveUpdate.consent.test.ts",
  // Vaul/Radix focus-scope state must not carry across unrelated overlay suites.
  "src/app/components/ResponsiveFilters.test.tsx",
  "src/app/components/ResponsiveSheet.focus.test.tsx",
  // This suite proves zero acquisition; unrelated async fetches must not carry in.
  "src/app/screens/HomeLearningSection.test.tsx",
  "src/app/progressExport.test.ts",
  "src/app/share/curatedRoutineCards.test.ts",
  "src/app/content/reminderReadings.test.ts",
  "src/app/components/PrayerTrackerStats.test.tsx",
  "src/app/components/RoutineInsights.test.tsx",
  "src/app/screens/CompletionScreen.sharing.test.tsx",
  "src/app/components/AppSceneBackground.test.tsx",
  "src/app/share/quickRoutineShare.test.ts",
  "src/app/native/reminders.test.ts",
  "src/app/screens/settings/NotificationsPanel.native.test.tsx",
  "src/app/native/saveFile.test.ts",
  "src/app/hooks/useForegroundReminders.lifecycle.test.ts",
  "src/app/screens/ProgressScreen.periodNavigation.test.tsx",
  "src/app/share/ayahMushafRendering.test.ts",
  "src/app/screens/settings/AudioFileExports.test.tsx",
  "src/app/components/QuranVerseText.test.tsx",
  "src/app/hooks/useListeningMushafPage.test.tsx",
  // The shared observer/subscription singleton belongs to this suite's jsdom document.
  "src/app/hooks/useSafeAreaCollisionPadding.test.tsx",
  "src/app/hooks/useMushafMeaningsReady.test.tsx",
  "src/app/share/quranGlyphs.test.ts",
  "src/app/hooks/useMushafPlayback.test.tsx",
  "src/app/hooks/useReviewedListeningTiming.test.tsx",
  "src/app/hooks/useQuranPlaybackPage.test.tsx",
  "src/app/audio/providerTimingLoader.test.ts",
  "src/app/audio/useSurahTrackNavigation.test.tsx",
  "src/app/content/quranTranslations.test.ts",
  "src/app/components/AyahShareStudio.test.tsx",
  "src/app/components/MushafExcerpt.test.tsx",
  "src/app/components/FridayProgressStats.test.tsx",
  "src/app/audio/ownerTimingLoader.test.ts",
  "src/app/components/QuranListeningReader.test.tsx",
  "src/app/hooks/useAppStatePersistence.test.tsx",
  "src/app/App.composition.test.tsx",
  "src/app/audio/audioOfflineCache.resume.test.ts",
  "src/app/audio/travelPreparation.test.ts",
  "src/app/components/AppErrorBoundary.test.tsx",
  "src/app/components/CollectionShareModal.test.tsx",
  "src/app/components/ShareableCardModal.test.tsx",
  "src/app/components/ReadingScreenChrome.test.tsx",
  "src/app/content/qcfMushaf.test.ts",
  "src/app/content/nativeMushafDownload.test.ts",
  "src/app/content/mushafOfflineCache.test.ts",
  "src/app/hooks/useAuthHandlers.test.ts",
  "src/app/hooks/useAndroidBackNavigation.native.test.ts",
  "src/app/hooks/usePwaLifecycle.test.ts",
  "src/app/hooks/useRemoteAccountSync.test.tsx",
  "src/app/hooks/useSettingsHandlers.test.ts",
  "src/app/hooks/useForegroundReminders.native.test.ts",
  "src/app/releaseNotes.test.ts",
  "src/app/share/shareDispatcher.test.ts",
  "src/app/startupMaintenance.test.ts",
  "src/app/screens/settings/DownloadsPanel.test.tsx",
  "src/app/screens/settings/WhatsNewPanel.test.tsx",
  "src/app/screens/settings/AccountDataPanel.test.tsx",
  "src/app/screens/settings/SettingsSection.test.tsx",
  "src/app/native/haptics.test.ts",
  "src/app/hooks/useAppRouting.native.test.tsx",
  "src/lib/auth.test.ts",
];
