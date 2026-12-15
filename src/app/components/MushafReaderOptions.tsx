import { useId, useRef, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { shouldReduceMotion } from "../motionPreferences";
import { MushafPressFeedback } from "./MushafPressFeedback";
import * as Popover from "@radix-ui/react-popover";
import { ResponsiveSheet, SheetHeader } from "./ResponsiveSheet";
import { MushafAppearanceOptions, type MushafSettingsSheetProps } from "./MushafSettingsSheet";
import { MushafTajweedOptions } from "./MushafTajweedOptions";
import { fullPageTajweedAvailable } from "../content/tajweedPageAvailability";
import { t } from "../i18n";
import { readerOptionsText as copy } from "../i18n/mushafReaderOptions";
import { formatNumerals } from "../formatting";
import { useOverlayOrigin, registerOverlayOpener, overlayReturnTarget } from "../hooks/useOverlayOrigin";
import { useOverlayBack } from "../hooks/useOverlayBack";
import { useSafeAreaCollisionPadding } from "../hooks/useSafeAreaCollisionPadding";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { handleRadioNavigation } from "./radioNavigation";
import { ToggleTrack } from "./SettingsRow";
import { MushafKeyboardShortcutList } from "./MushafKeyboardShortcuts";
import { Bookmark, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Eye, SlidersHorizontal } from "./icons";
import "./mushaf-reader-options.css";

export interface MushafReaderOptionsProps extends Omit<MushafSettingsSheetProps, "onSelectTheme"> {
  /** Only palette choices are useful while the complete enlarged page stays mounted. */
  enlarged?: boolean;
  onSelectTheme?: MushafSettingsSheetProps["onSelectTheme"];
  readingMode?: "mushaf" | "bilingual";
  onSelectReadingMode?: (mode: "mushaf" | "bilingual") => void;
  onOpenBookmarks: () => void;
  onEnterFocusMode: () => void;
  onOpenBenefit?: () => void;
  onReadExternally?: () => void;
  onOpenReadingPlan?: () => void;
  playbackFollowing?: { enabled: boolean; onToggle: () => void };
}

/** One options owner. Translation/Tafsir and difficult-word tools remain independent. */
export function MushafReaderOptions(props: MushafReaderOptionsProps) {
  const { open, onClose, language, direction } = props;
  const [section, setSection] = useState<"view" | "tajweed" | "appearance" | "help">("view");
  const id = useId();
  const systemReducedMotion = useReducedMotion();
  const reducedMotion = systemReducedMotion || shouldReduceMotion();
  const handoff = useRef(false);
  const surface = useRef<HTMLDivElement>(null);
  const source = useOverlayOrigin(open);
  const anchored = props.showToolbarSide && !!source.opener;
  const back = useOverlayBack(open && !!anchored, onClose);
  const safePadding = useSafeAreaCollisionPadding(12);
  const touch = useMediaQuery("(pointer: coarse)");
  const resolvedTheme = props.theme === "follow-app" ? (props.appTheme ?? "midnight") : props.theme;
  const themeClass = `theme-${resolvedTheme} mushaf-protected-overlay mushaf-reader-options`;
  const Chevron = direction === "rtl" ? ChevronLeft : ChevronRight;
  const title = copy(language, "title");
  const showTajweedTab = !props.enlarged && Boolean(props.tajweed) && fullPageTajweedAvailable();
  const sections: readonly ("view" | "tajweed" | "appearance" | "help")[] = props.enlarged
    ? ["appearance"]
    : [
        "view",
        ...(showTajweedTab ? (["tajweed"] as const) : []),
        ...(props.onSelectTheme ? (["appearance"] as const) : []),
        "help",
      ];
  const activeSection = props.enlarged ? "appearance" : sections.includes(section) ? section : "view";
  const action = (onSelect: () => void) => {
    handoff.current = true;
    onClose();
    onSelect();
  };
  const restoreFocus = (event: Event) => {
    event.preventDefault();
    if (!handoff.current) overlayReturnTarget(source.opener, source.frame)?.focus({ preventScroll: true });
    handoff.current = false;
  };
  const radios = <T extends string>(
    name: string,
    values: readonly (readonly [T, string])[],
    value: T,
    select: (next: T) => void,
    testPrefix: string,
  ) => (
    <fieldset className="mushaf-options-field">
      <legend>{name}</legend>
      <div role="radiogroup" aria-label={name} dir={direction} className="mushaf-options-segments">
        {values.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={key === value}
            tabIndex={key === value ? 0 : -1}
            onKeyDown={handleRadioNavigation}
            onClick={() => select(key)}
            data-testid={`${testPrefix}-${key}`}
          >
            {key === value && <Check size={14} aria-hidden="true" />}
            <span>{label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
  const body = (
    <div className="mushaf-options-frame" dir={direction}>
      <SheetHeader
        className="mushaf-settings-header"
        title={title}
        subtitle={`${props.surahName} · ${t(language, "mushaf.pageLabel", { page: formatNumerals(props.pageNumber, language) })}`}
        onClose={onClose}
        language={language}
        direction={direction}
      />
      <LayoutGroup id={`${id}-tabs`}>
        <div className="mushaf-options-tabs" role="tablist" aria-label={title} dir={direction}>
          {sections.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`${id}-${tab}`}
              aria-controls={`${id}-panel`}
              aria-selected={activeSection === tab}
              tabIndex={activeSection === tab ? 0 : -1}
              onClick={() => setSection(tab)}
              onKeyDown={(event) => {
                const tabs: readonly ("view" | "tajweed" | "appearance" | "help")[] = sections;
                const index = tabs.indexOf(tab);
                const forward = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
                const backward = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? tabs.length - 1
                      : event.key === forward
                        ? (index + 1) % tabs.length
                        : event.key === backward
                          ? (index + tabs.length - 1) % tabs.length
                          : -1;
                if (next < 0) return;
                event.preventDefault();
                setSection(tabs[next]!);
                document.getElementById(`${id}-${tabs[next]}`)?.focus();
              }}
            >
              {activeSection === tab &&
                (reducedMotion ? (
                  <span className="mushaf-options-tab-indicator" aria-hidden="true" />
                ) : (
                  <motion.span
                    layoutId={`${id}-selected-tab`}
                    className="mushaf-options-tab-indicator"
                    aria-hidden="true"
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  />
                ))}
              <span className="mushaf-options-tab-label">{copy(language, tab)}</span>
              <MushafPressFeedback />
            </button>
          ))}
        </div>
      </LayoutGroup>
      <div
        className="mushaf-options-body"
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${activeSection}`}
      >
        {activeSection === "view" && (
          <>
            {props.onSelectReadingMode &&
              radios(
                copy(language, "mode"),
                [
                  ["mushaf", t(language, "mushaf.modeMushaf")],
                  ["bilingual", copy(language, "bilingual")],
                ],
                props.readingMode ?? "mushaf",
                (mode) => {
                  onClose();
                  props.onSelectReadingMode?.(mode);
                },
                "quick-mode",
              )}
            {props.readingMode !== "bilingual" &&
              props.autoSpreadRoom &&
              props.onSelectLayout &&
              radios(
                t(language, "mushaf.layoutTitle"),
                [
                  ["auto", t(language, "mushaf.layoutAuto")],
                  ["single", t(language, "mushaf.layoutSingle")],
                  ["spread", t(language, "mushaf.layoutSpread")],
                ],
                props.mushafLayout,
                props.onSelectLayout,
                "mushaf-layout-option",
              )}
            {props.showToolbarSide &&
              props.onSelectToolbarSide &&
              radios(
                t(language, "mushaf.toolbarSideTitle"),
                [
                  ["right", t(language, "mushaf.toolbarSideRight")],
                  ["left", t(language, "mushaf.toolbarSideLeft")],
                ],
                props.toolbarSide,
                props.onSelectToolbarSide,
                "mushaf-toolbar-side-option",
              )}
            {props.playbackFollowing && (
              <button
                type="button"
                role="switch"
                aria-checked={props.playbackFollowing.enabled}
                onClick={props.playbackFollowing.onToggle}
                className="mushaf-options-row"
              >
                <BookOpen size={20} aria-hidden="true" />
                <span>{t(language, "quranListening.follow")}</span>
                <ToggleTrack checked={props.playbackFollowing.enabled} />
              </button>
            )}
            {props.onOpenReadingPlan && (
              <button type="button" className="mushaf-options-row" onClick={() => action(props.onOpenReadingPlan!)}>
                <BookOpen size={20} aria-hidden="true" />
                <span>{t(language, "mushaf.readingPlanLabel")}</span>
                <Chevron size={16} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              className="mushaf-options-row"
              onClick={() => action(props.onOpenBookmarks)}
              data-testid="mushaf-options-bookmarks"
            >
              <Bookmark size={20} aria-hidden="true" />
              <span>{t(language, "mushaf.tabBookmarks")}</span>
              <Chevron size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="mushaf-options-row"
              onClick={() => action(props.onEnterFocusMode)}
              data-testid="mushaf-focus-enter"
            >
              <Eye size={20} aria-hidden="true" />
              <span>
                {copy(language, "hide")}
                <small>{copy(language, "hideHint")}</small>
              </span>
            </button>
            {props.onReadExternally && (
              <button type="button" className="mushaf-options-row" onClick={() => action(props.onReadExternally!)}>
                <Check size={20} aria-hidden="true" />
                <span>{t(language, "reader.readExternally")}</span>
              </button>
            )}
          </>
        )}
        {activeSection === "tajweed" && props.tajweed && (
          <MushafTajweedOptions
            {...props.tajweed}
            direction={direction}
            theme={resolvedTheme}
            onOpenGuide={props.tajweed.onOpenGuide ? () => action(props.tajweed!.onOpenGuide!) : undefined}
          />
        )}
        {activeSection === "appearance" && props.onSelectTheme && (
          <>
            <MushafAppearanceOptions
              language={language}
              theme={props.theme}
              appTheme={props.appTheme}
              onSelectTheme={props.onSelectTheme}
            />
            {!props.enlarged && touch && props.onSelectColorGestures && (
              <button
                type="button"
                role="switch"
                aria-checked={props.colorGestures ?? true}
                onClick={() => props.onSelectColorGestures?.(!(props.colorGestures ?? true))}
                className="mushaf-options-row"
              >
                <SlidersHorizontal size={20} aria-hidden="true" />
                <span>{t(language, "mushaf.colorGestures")}</span>
                <ToggleTrack checked={props.colorGestures ?? true} />
              </button>
            )}
            {!props.enlarged && <p className="mushaf-options-hint">{copy(language, "enlargeHint")}</p>}
          </>
        )}
        {activeSection === "help" && (
          <>
            <p className="mushaf-options-hint">{copy(language, "progressHelp")}</p>
            {props.showKeyboardHelp && !touch && (
              <details className="mushaf-advanced-display">
                <summary>
                  {t(language, "mushaf.keyboardTitle")}
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <MushafKeyboardShortcutList language={language} />
              </details>
            )}
            <details className="mushaf-advanced-display">
              <summary>
                {t(language, "mushaf.gestureGuide")}
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <p>{t(language, "mushaf.gestureGuideBody")}</p>
            </details>
            {props.onOpenBenefit && (
              <button type="button" className="mushaf-options-row" onClick={() => action(props.onOpenBenefit!)}>
                <BookOpen size={20} aria-hidden="true" />
                <span>{t(language, "reader.referencesButton")}</span>
                <Chevron size={16} aria-hidden="true" />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );

  if (anchored)
    return (
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) onClose();
        }}
        modal
      >
        <Popover.Anchor
          virtualRef={{
            current: {
              // A viewport change may replace the phone trigger with the rail.
              getBoundingClientRect: () =>
                (overlayReturnTarget(source.opener, source.frame) ?? source.opener)!.getBoundingClientRect(),
            },
          }}
        />
        <Popover.Portal>
          <Popover.Content
            ref={surface}
            role="dialog"
            aria-label={title}
            aria-describedby={undefined}
            dir={direction}
            data-testid="mushaf-settings-sheet"
            data-dropdown-surface=""
            data-overlay-surface="contextual"
            data-back-dismiss={back}
            data-prevent-count="true"
            side={props.toolbarSide === "right" ? "left" : "right"}
            sideOffset={12}
            align="end"
            collisionPadding={safePadding}
            onOpenAutoFocus={() => {
              if (surface.current) registerOverlayOpener(surface.current, source.opener);
            }}
            onCloseAutoFocus={restoreFocus}
            onEscapeKeyDown={(event) => event.stopPropagation()}
            className={`${themeClass} mushaf-options-popover`}
          >
            {body}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    );
  return (
    <ResponsiveSheet
      open={open}
      onClose={onClose}
      title={title}
      language={language}
      direction={direction}
      protectedSurface
      testId="mushaf-settings-sheet"
      showCloseButton={false}
      onCloseAutoFocus={restoreFocus}
      dialogClassName={themeClass}
      drawerClassName={themeClass}
    >
      {body}
    </ResponsiveSheet>
  );
}
