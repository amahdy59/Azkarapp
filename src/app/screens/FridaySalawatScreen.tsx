import { ConfirmDialog } from "../components/ConfirmDialog";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { ReferenceCard } from "../components/ReferenceCard";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { DevotionalAction } from "../components/DevotionalControls";
import { useStandaloneReadingFocus } from "../hooks/useStandaloneReadingFocus";
import { StandaloneCounterFooter } from "../components/StandaloneCounterFooter";
import { CounterKeyboardHelp } from "../components/CounterKeyboardHelp";
import { useCounterAnnouncement } from "../hooks/useCounterAnnouncement";
import { CounterTargetPicker } from "../components/CounterTargetPicker";
import {
  ArrowPrevious,
  Check,
  Lightbulb,
  Keyboard,
  MoreVertical,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "../components/icons";
import { ReadingScreenChrome } from "../components/ReadingScreenChrome";
import { READING_HEADER_ACTION_CLASS } from "../components/ReadingHeaderSurface";
import { ScopedListenButton } from "../components/ScopedListenButton";
import { ResponsiveSheet, SheetHeader } from "../components/ResponsiveSheet";
import { useScopedListenAudio } from "../hooks/useScopedListenAudio";
import type { AudioController } from "../audio/AudioProvider";
import { useCountingSurface } from "../components/countingSurface";
import { ScreenContainer } from "../components/ScreenContainer";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { ZikrCounterSurface } from "../components/ZikrComponents";
import { COMPACT_TOUCH_KEYBOARD_HELP_QUERY, isCounterShortcutBlocked } from "../keyboardShortcuts";
import { useCounterClickFeedback } from "../hooks/useCounterClickFeedback";
import { formatNumerals } from "../formatting";
import { readFridaySalawatProgress, writeFridaySalawatProgress, type FridaySalawatTarget } from "../fridayProgress";
import { useWakeLock } from "../hooks/useWakeLock";
import { vibrateIfEnabled } from "../motionPreferences";
import { t } from "../i18n";
import { getReadingFontSize } from "./readingTypography";
import { SALAWAT_FORMULAS, SalawatFormulaPicker, type SalawatFormula } from "../components/SalawatFormulaPicker";
import type { AppLanguage, TextSizeOption, Zikr } from "../types";

const SharingPreview = lazy(() =>
  import("../components/CollectionShareModal").then((module) => ({ default: module.CollectionShareModal })),
);

function salawatToShareZikr(formula: SalawatFormula): Zikr {
  return {
    id: formula.id,
    canonicalKey: formula.id,
    audioBehavior: { defaultMode: "play-once", supportedModes: ["play-once"] },
    arabicText: formula.textAr,
    transliteration: formula.transliterationEn,
    translation: formula.transliterationEn,
    sourceReference: "Sahih Muslim 408, Sunan Abi Dawud 1047",
    sourceReferenceArabic: "صحيح مسلم ٤٠٨ ، سنن أبي داود ١٠٤٧",
    benefit: "Whoever sends one blessing upon the Prophet ﷺ, Allah sends ten blessings upon that person.",
    benefitArabic: "«مَنْ صَلَّى عَلَيَّ وَاحِدَةً صَلَّى اللَّهُ عَلَيْهِ عَشْرًا».",
    category: "friday_kahf",
    orderIndex: 0,
    repetitionCount: 100,
  };
}

const EVIDENCE = {
  en: {
    muslim: "Whoever sends one blessing upon the Prophet ﷺ, Allah sends ten blessings upon that person.",
    muslimSource: "Sahih Muslim 408",
    friday: "Friday is among the best of your days, so increase your prayers upon the Prophet ﷺ on it.",
    fridaySource: "Sunan Abi Dawud 1047 — Sahih",
  },
  ar: {
    muslim: "«مَنْ صَلَّى عَلَيَّ وَاحِدَةً صَلَّى اللَّهُ عَلَيْهِ عَشْرًا».",
    muslimSource: "صحيح مسلم ٤٠٨",
    friday: "«إِنَّ مِنْ أَفْضَلِ أَيَّامِكُمْ يَوْمَ الْجُمُعَةِ، فَأَكْثِرُوا عَلَيَّ مِنَ الصَّلَاةِ فِيهِ».",
    fridaySource: "سنن أبي داود ١٠٤٧ — صحيح",
  },
} as const;

function ReferenceLink({
  text,
  source,
  href,
  language,
}: {
  text: string;
  source: string;
  href: string;
  language: AppLanguage;
}) {
  return (
    <ReferenceCard
      body={text}
      sourceText={source}
      sourceUrl={href}
      copyable={true}
      language={language}
      isArabicText={language === "ar"}
    />
  );
}

function getNextSalawatTarget(currentTarget: number): number {
  const presets = [10, 33, 100, 1000];
  const next = presets.find((p) => p > currentTarget);
  if (next) return next;
  if (currentTarget >= 1000) return currentTarget + 500;
  return currentTarget + 10;
}

export function FridaySalawatScreen({
  language,
  direction,
  onBack,
  reduceMotion = false,
  hapticFeedback = true,
  textSize = "medium",
  onTextSizeChange,
  audioController,
  requestAudioModule,
  audioModuleLoading,
  audioModuleError,
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  onBack: () => void;
  reduceMotion?: boolean;
  /** Matches the reader and the Masbaha: counting is felt, not only heard. */
  hapticFeedback?: boolean;
  textSize?: TextSizeOption;
  onTextSizeChange?: (size: TextSizeOption) => void;
  audioController?: AudioController | null;
  requestAudioModule?: () => void;
  audioModuleLoading?: boolean;
  audioModuleError?: boolean;
}) {
  const copy = EVIDENCE[language];
  const { focusMode, setFocusMode, focusToggleRef, readingScrollRef } = useStandaloneReadingFocus();
  const [selectedFormula, setSelectedFormula] = useState<SalawatFormula>(() => SALAWAT_FORMULAS[0]!);
  const [currentTextSize, setCurrentTextSize] = useState<TextSizeOption>(textSize);
  const [shareOpen, setShareOpen] = useState(false);
  const compactTouch = useMediaQuery(COMPACT_TOUCH_KEYBOARD_HELP_QUERY);
  const [keyboardHelpOpen, setKeyboardHelpOpen] = useState(false);
  const moreTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setCurrentTextSize(textSize);
  }, [textSize]);

  const handleTextSizeChange = (newSize: TextSizeOption) => {
    setCurrentTextSize(newSize);
    onTextSizeChange?.(newSize);
  };

  const [progress, setProgress] = useState(readFridaySalawatProgress);
  const [showBenefits, setShowBenefits] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [rounds, setRounds] = useState(0);
  const [completedRoundCount, setCompletedRoundCount] = useState(0);
  const complete = progress.count >= progress.target;
  const progressPercent = Math.min(100, Math.round((progress.count / progress.target) * 100));

  useWakeLock(true);

  const persist = useCallback((count: number, target: FridaySalawatTarget) => {
    const next = { count, target };
    setProgress(next);
    writeFridaySalawatProgress(next);
  }, []);

  /* The same tap feedback the reader and the masbaha give. This counter had
     none, so the one action it exists for was the only counting tap in the app
     that answered silently. */
  const { soundEnabled, toggleSound, playClickFeedback } = useCounterClickFeedback();
  const listenAudio = useScopedListenAudio({
    scope: "friday_salawat",
    itemId: selectedFormula.id,
    titleArabic: selectedFormula.nameAr,
    titleEnglish: selectedFormula.nameEn,
    audioController,
    requestAudioModule,
    audioModuleLoading,
    audioModuleError,
  });

  const increment = useCallback(() => {
    if (complete) {
      setShowCompletionModal(true);
      return;
    }
    playClickFeedback();
    const next = progress.count + 1;
    const reachedTarget = next >= progress.target;
    if (reachedTarget) {
      vibrateIfEnabled(hapticFeedback, [30, 50, 30, 50, 50]);
    } else if (next > 0 && next % 33 === 0) {
      vibrateIfEnabled(hapticFeedback, [25, 30, 25]);
    } else {
      vibrateIfEnabled(hapticFeedback, 15);
    }
    persist(next, progress.target);
    if (reachedTarget) {
      setShowCompletionModal(true);
    }
  }, [complete, hapticFeedback, persist, playClickFeedback, progress.count, progress.target]);

  const handleContinueHigherTarget = useCallback(() => {
    const nextTarget = getNextSalawatTarget(progress.target);
    persist(progress.count, nextTarget);
    setShowCompletionModal(false);
  }, [persist, progress.count, progress.target]);

  const handleStartNewRound = useCallback(() => {
    setRounds((r) => r + 1);
    setCompletedRoundCount((total) => total + progress.count);
    persist(0, progress.target);
    setShowCompletionModal(false);
  }, [persist, progress.count, progress.target]);

  const handleReturn = useCallback(() => {
    setShowCompletionModal(false);
    onBack();
  }, [onBack]);

  const [confirmReset, setConfirmReset] = useState(false);
  const reset = useCallback(() => {
    if (progress.count || rounds) setConfirmReset(true);
  }, [progress.count, rounds]);
  const clearCounter = useCallback(() => {
    setConfirmReset(false);
    persist(0, progress.target);
    setRounds(0);
    setCompletedRoundCount(0);
    setShowCompletionModal(false);
  }, [persist, progress.target]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && (showBenefits || showCompletionModal)) {
        event.preventDefault();
        if (showBenefits) setShowBenefits(false);
        else setShowCompletionModal(false);
        return;
      }
      if (
        event.key === "Escape" &&
        focusMode &&
        !event.defaultPrevented &&
        !document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]')
      ) {
        event.preventDefault();
        setFocusMode(false);
        return;
      }
      if (isCounterShortcutBlocked(event)) return;
      const activeElement = document.activeElement;
      const focusedControl =
        activeElement instanceof Element &&
        activeElement.closest(
          'button, a[href], input, textarea, select, [contenteditable="true"], [role="button"], [role="checkbox"], [role="combobox"], [role="menuitem"], [role="option"], [role="radio"], [role="search"], [role="switch"], [role="tab"], [role="textbox"]',
        );
      if (event.key === "Escape") {
        event.preventDefault();
        if (showBenefits) setShowBenefits(false);
        else if (showCompletionModal) setShowCompletionModal(false);
        else onBack();
        return;
      }
      if (focusedControl || showBenefits || showCompletionModal) return;
      if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        if (complete) {
          setShowCompletionModal(true);
        } else {
          increment();
        }
      } else if (event.key === "r" || event.key === "R" || event.key === "ق") {
        event.preventDefault();
        reset();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [complete, increment, onBack, reset, showBenefits, showCompletionModal, focusMode, setFocusMode]);

  const { pressStyle, surfaceProps } = useCountingSurface({ onCount: increment, reduceMotion });
  const counterAnnouncement = useCounterAnnouncement(progress.count, progress.target, language, String(rounds));

  return (
    <ScreenContainer
      dir={direction}
      data-reading-focus={focusMode}
      className="relative flex flex-col overflow-y-auto h-full !pb-0 sm:!pt-0"
      screenName={t(language, "fridaySalawat.title")}
    >
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <div data-reading-chrome>
          <ReadingScreenChrome
            language={language}
            direction={direction}
            title={t(language, "fridaySalawat.title")}
            onBack={onBack}
            testId="salawat"
            textSize={currentTextSize}
            onTextSizeChange={handleTextSizeChange}
            progress={{
              value: progress.count,
              max: progress.target,
              percentLabel: `${formatNumerals(progressPercent, language)}%`,
              countLabel: `${formatNumerals(progress.count, language)} / ${formatNumerals(progress.target, language)}`,
              ariaLabel: t(language, "fridaySalawat.target"),
            }}
            subRow={
              <div className="w-full" data-prevent-count="true">
                <div
                  className="counter-picker-row relative z-20 flex items-center gap-2 sm:gap-3"
                  data-prevent-count="true"
                >
                  <div className="min-w-0 flex-1">
                    <SalawatFormulaPicker
                      formulas={SALAWAT_FORMULAS}
                      selected={selectedFormula}
                      language={language}
                      direction={direction}
                      onSelect={(f) => setSelectedFormula(f)}
                    />
                  </div>
                  <div className="min-w-fit shrink-0">
                    <CounterTargetPicker
                      activeTarget={progress.target}
                      onTargetChange={(target) => {
                        persist(0, target);
                        setShowCompletionModal(false);
                      }}
                      language={language}
                      direction={direction}
                      allowOpen={false}
                    />
                  </div>
                </div>
              </div>
            }
            actions={(tier) => {
              const isWide = tier === "wide";
              const actionClass = READING_HEADER_ACTION_CLASS;
              return (
                <div className="flex items-center gap-1.5">
                  {listenAudio.hasAudio && (
                    <ScopedListenButton
                      language={language}
                      isPlaying={listenAudio.isPlaying}
                      isLoading={listenAudio.isLoading}
                      unavailable={listenAudio.unavailable}
                      testId="salawat-audio-toggle"
                      onClick={listenAudio.toggleListen}
                    />
                  )}
                  <DropdownMenu dir={direction}>
                    <DropdownMenuTrigger
                      ref={moreTriggerRef}
                      className={actionClass}
                      aria-label={t(language, "common.moreOptions")}
                    >
                      <MoreVertical size={20} aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {isWide && !compactTouch && (
                        <DropdownMenuItem onSelect={() => setKeyboardHelpOpen(true)}>
                          <Keyboard size={16} aria-hidden="true" />
                          {t(language, "reader.keyboardShortcuts")}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={toggleSound}>
                        {soundEnabled ? (
                          <Volume2 size={16} className="text-primary me-2" aria-hidden="true" />
                        ) : (
                          <VolumeX size={16} className="text-muted-foreground me-2" aria-hidden="true" />
                        )}
                        <span>{t(language, soundEnabled ? "counter.muteSound" : "counter.enableSound")}</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={reset} disabled={progress.count === 0 && rounds === 0}>
                        <RotateCcw size={16} className="text-muted-foreground me-2" aria-hidden="true" />
                        <span>{t(language, "fridaySalawat.reset")}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            }}
          />
        </div>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {counterAnnouncement}
        </p>

        <div className="counter-reading-canvas relative mx-4 mb-4 mt-4 flex flex-1 overflow-hidden bg-transparent">
          <div
            className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden cursor-pointer"
            data-testid="reader-card"
            data-counting-mode="canvas"
            {...surfaceProps}
          >
            <div
              className="salawat-stage mx-auto flex min-h-0 w-full max-w-[44rem] flex-1 flex-col justify-between select-none relative"
              data-testid="salawat-content"
            >
              <div className="relative flex min-h-0 flex-1">
                <div
                  ref={readingScrollRef}
                  // The reading viewport needs keyboard scrolling, matching ReaderScreen.
                  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                  tabIndex={0}
                  role="region"
                  aria-label={t(language, "reader.readingText")}
                  className="reader-text-scroll h-full min-h-0 w-full overflow-y-auto ps-6 pe-7 md:px-20 py-4 outline-none focus-visible:outline-none focus:ring-0"
                >
                  <div className="reading-measure mx-auto flex min-h-full w-full flex-col py-4">
                    <div style={pressStyle} className="my-auto w-full flex flex-col items-center justify-center">
                      <p
                        className="zikr-text max-w-[34rem] text-center font-medium leading-[2.1] text-foreground"
                        dir="rtl"
                        lang="ar"
                        style={{
                          fontFamily: "var(--font-zikr)",
                          fontSize: getReadingFontSize({
                            textSize: currentTextSize,
                            arabicLength: selectedFormula.textAr.length,
                            longSurah: false,
                          }),
                        }}
                      >
                        {selectedFormula.textAr}
                      </p>
                      {language !== "ar" && (
                        <p
                          className="mt-3 max-w-[34rem] text-center text-sm font-semibold leading-7 text-muted-foreground"
                          dir="ltr"
                        >
                          {selectedFormula.transliterationEn}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <footer className="screen-chrome-footer shrink-0">
                <div data-testid="reader-counter-stack">
                  {rounds > 0 && (
                    <div className="mb-2 text-center text-xs font-bold text-muted-foreground" aria-live="polite">
                      {t(language, "fridaySalawat.roundTally", {
                        round: formatNumerals(rounds + 1, language),
                        total: formatNumerals(completedRoundCount + progress.count, language),
                      })}
                    </div>
                  )}
                  <StandaloneCounterFooter
                    language={language}
                    direction={direction}
                    focusMode={focusMode}
                    onToggleFocus={() => setFocusMode((value) => !value)}
                    focusToggleRef={focusToggleRef}
                    soundEnabled={soundEnabled}
                    onToggleSound={toggleSound}
                    onReset={reset}
                    resetDisabled={progress.count === 0 && rounds === 0}
                    onShare={() => setShareOpen(true)}
                    benefit={
                      <DevotionalAction
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.currentTarget.focus({ preventScroll: true });
                          setShowBenefits(true);
                        }}
                        aria-haspopup="dialog"
                        aria-label={t(language, "fridaySalawat.benefits")}
                        title={t(language, "fridaySalawat.benefits")}
                        data-testid="salawat-benefit-dock-button"
                      >
                        <Lightbulb size={20} aria-hidden="true" />
                        <span className="reader-tool-label text-label font-semibold">
                          {t(language, "reader.referencesButton")}
                        </span>
                      </DevotionalAction>
                    }
                    counter={
                      <ZikrCounterSurface
                        count={progress.count}
                        total={progress.target}
                        complete={complete}
                        onTap={increment}
                        onCompleteTap={() => setShowCompletionModal(true)}
                        language={language}
                        instructionText={t(language, "reader.tapAnywhere")}
                        testId="salawat-counter"
                        reduceMotion={reduceMotion}
                      />
                    }
                  />
                </div>
              </footer>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title={t(language, "fridaySalawat.reset")}
        description={t(language, "fridaySalawat.resetDescription")}
        confirmLabel={t(language, "fridaySalawat.reset")}
        cancelLabel={t(language, "common.cancel")}
        destructive
        onConfirm={clearCounter}
        onCancel={() => setConfirmReset(false)}
      />
      <CounterKeyboardHelp
        language={language}
        direction={direction}
        open={keyboardHelpOpen}
        onOpenChange={setKeyboardHelpOpen}
        showTrigger={false}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          moreTriggerRef.current?.focus();
        }}
        shortcuts={[
          { keys: ["Space"], label: t(language, "reader.shortcutCount") },
          { keys: ["R"], label: t(language, "reader.shortcutReset") },
          { keys: ["Esc"], label: t(language, "reader.shortcutBack") },
        ]}
      />
      {showCompletionModal && (
        <ResponsiveSheet
          open
          onClose={() => setShowCompletionModal(false)}
          title={t(language, "counter.goalReached")}
          direction={direction}
          language={language}
          maxWidthClassName="max-w-sm"
          showCloseButton={false}
          drawerClassName="pb-[max(1.5rem,var(--app-safe-area-bottom))]"
        >
          <div className="flex min-h-0 flex-col overflow-hidden text-start">
            <SheetHeader
              title={t(language, "counter.goalReached")}
              icon={<Check size={20} strokeWidth={3} aria-hidden="true" />}
              onClose={() => setShowCompletionModal(false)}
              language={language}
              direction={direction}
            />
            <div className="min-h-0 overflow-y-auto p-5 sm:p-6 text-center">
              <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-success/20 text-success">
                <Check size={32} strokeWidth={3} aria-hidden="true" />
              </div>
              <p className="mb-2 text-sm font-semibold text-muted-foreground">
                {t(language, "counter.salawatCompletedDetail", { count: formatNumerals(progress.count, language) })}
              </p>
              {rounds > 0 && (
                <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  <Sparkles size={14} aria-hidden="true" />
                  {t(language, "counter.roundCompleted", { round: formatNumerals(rounds + 1, language) })}
                </p>
              )}
              <div className="mt-4 space-y-2">
                <Button
                  onClick={handleContinueHigherTarget}
                  size="lg"
                  className="w-full gap-2"
                  data-testid="salawat-continue-streak-btn"
                >
                  <Sparkles size={18} aria-hidden="true" />
                  {t(language, "counter.continueHigherTargetWithNum", {
                    target: formatNumerals(getNextSalawatTarget(progress.target), language),
                  })}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleStartNewRound}
                  size="lg"
                  className="w-full gap-2"
                  data-testid="salawat-new-round-btn"
                >
                  <Play size={18} aria-hidden="true" />
                  {t(language, "counter.newRoundWithNum", { round: formatNumerals(rounds + 2, language) })} (
                  {formatNumerals(progress.target, language)})
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleReturn}
                  size="lg"
                  className="w-full gap-2 text-muted-foreground hover:text-foreground"
                  data-testid="salawat-return-btn"
                >
                  <ArrowPrevious size={18} data-rtl-flip aria-hidden="true" />
                  {t(language, "counter.returnToHub")}
                </Button>
              </div>
            </div>
          </div>
        </ResponsiveSheet>
      )}

      {showBenefits && (
        <ResponsiveSheet
          open
          onClose={() => setShowBenefits(false)}
          title={t(language, "fridaySalawat.benefits")}
          direction={direction}
          language={language}
          testId="salawat-benefits-sheet"
          maxWidthClassName="max-w-lg"
          showCloseButton={false}
          drawerClassName="pb-[max(1.25rem,var(--app-safe-area-bottom))]"
        >
          <div className="flex flex-col h-full max-h-[82vh] overflow-hidden text-start">
            <SheetHeader
              title={t(language, "fridaySalawat.benefits")}
              icon={<Lightbulb size={20} aria-hidden="true" />}
              onClose={() => setShowBenefits(false)}
              language={language}
              direction={direction}
            />

            <div className="flex-1 overflow-y-auto space-y-3.5 px-5 py-4 pe-4">
              <ReferenceLink
                text={copy.muslim}
                source={copy.muslimSource}
                href="https://sunnah.com/muslim:408"
                language={language}
              />
              <ReferenceLink
                text={copy.friday}
                source={copy.fridaySource}
                href="https://sunnah.com/abudawud:1047"
                language={language}
              />
            </div>
          </div>
        </ResponsiveSheet>
      )}

      {shareOpen && (
        <Suspense fallback={null}>
          <SharingPreview
            open
            onClose={() => setShareOpen(false)}
            single
            collectionTitle={selectedFormula.nameAr || t(language, "fridaySalawat.title")}
            collectionTitleArabic={selectedFormula.nameAr}
            items={[salawatToShareZikr(selectedFormula)]}
            readerIndex={0}
            language={language}
            themeMode="midnight"
          />
        </Suspense>
      )}
    </ScreenContainer>
  );
}
