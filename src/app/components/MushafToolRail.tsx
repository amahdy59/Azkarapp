import { type ReactNode } from "react";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import type { AppLanguage } from "../types";
import { ControlTooltip } from "./ControlTooltip";
import { MushafChromeButton } from "./MushafReadingChrome";
import { MushafPressFeedback } from "./MushafPressFeedback";
import { CheckCircle2, ChevronLeft, ChevronRight, BookOpen, Eye, HelpCircle } from "./icons";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpenText,
  Languages,
  Maximize,
  Minimize,
  Ellipsis as MoreVertical,
  Pause,
  Play,
  SlidersHorizontal,
} from "./mushafToolbarIcons";
import type { AudioStatus } from "../audio/audioTypes";
import { MUSHAF_RAIL_WIDTH } from "./mushafRailMetrics";
export { MUSHAF_RAIL_WIDTH, mushafRailSpace } from "./mushafRailMetrics";
import "./mushaf-tool-rail.css";

/**
 * The surah's recitation, as the Mushaf needs to see it.
 *
 * Deliberately not a player: the app already has one audio controller and one
 * floating player carrying transport and seek. This is the reading surface's
 * view of that — whether a recitation exists, what it is doing, and one way to
 * start or interrupt it — so the Mushaf can offer listening without owning any
 * playback logic of its own.
 */
export interface SurahAudioControl {
  /** False when no reviewed recitation is assigned to this surah. */
  available: boolean;
  /** "idle" whenever the player is carrying something other than this surah. */
  status: AudioStatus;
  onToggle: () => void;
}

/** A view of the existing audio controller, also reachable when tools collapse. */
export function MushafRecitationButton({
  language,
  audio,
  compact = false,
}: {
  language: AppLanguage;
  audio?: SurahAudioControl;
  compact?: boolean;
}) {
  const playing = audio?.status === "playing" || audio?.status === "buffering";
  const actionLabel = t(language, playing ? "mushaf.pauseAction" : "mushaf.playAction");
  const label = `${actionLabel} — ${t(language, !audio?.available ? "reader.audioUnavailable" : playing ? "mushaf.pauseRecitation" : "mushaf.listenSurah")}`;
  return (
    <MushafChromeButton
      appearance={compact ? "icon" : "pill"}
      className="mushaf-play-action"
      data-testid="mushaf-rail-listen"
      aria-label={label}
      title={label}
      tooltip={compact && audio?.available ? label : ""}
      tooltipDirection={language === "ar" ? "rtl" : "ltr"}
      aria-busy={audio?.status === "loading" || audio?.status === "buffering"}
      disabled={!audio?.available}
      onClick={audio?.onToggle}
    >
      {playing ? (
        <Pause key="pause" className="mushaf-play-glyph" aria-hidden="true" />
      ) : (
        <Play key="play" className="mushaf-play-glyph" aria-hidden="true" />
      )}
      {!compact && <span className="mushaf-play-label">{actionLabel}</span>}
    </MushafChromeButton>
  );
}

/**
 * The Mushaf's tools, stood on end beside the paper.
 *
 * On a landscape screen the scarce dimension is height, and the two horizontal
 * chrome bars spent 112px of it on controls that need no width at all. Standing
 * them in a bounded rail returns that height to the page — the reading surface
 * is the point of the screen, and it should be the largest thing on it.
 *
 * The rail is not a second toolbar: where it is shown, it is the only one.
 */

export interface MushafToolRailAction {
  id: string;
  /** The full action name — the accessible name and the tooltip. */
  label: string;
  /** Single-line caption; full meaning stays in the accessible name and tooltip. */
  caption?: string;
  /**
   * Appended to the tooltip only, never to the accessible name.
   *
   * DEC-097 put the arrow-key behaviour in the footer as a static line. The
   * rail replaced that footer and has no room for a sentence, so the hint moves
   * to the control it describes, where a pointer user meets it on hover and a
   * screen-reader user still hears the plain action name.
   */
  hint?: string;
  icon: ReactNode;
  onClick: () => void;
  /** Renders as a switch with semantic state and a small visual indicator. */
  pressed?: boolean;
  disabled?: boolean;
  /** Present, false included, on any action that can be waiting. */
  busy?: boolean;
  testId?: string;
  expanded?: boolean;
}

/** Rail controls share one anatomy; only the label's size steps down. */
const RAIL_CELL =
  "mushaf-rail-cell flex items-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring";
/** Arabic ink reaches well past a 1.15 line box, so a clamped caption would
 *  crop its own descenders. */
const RAIL_LABEL = "mushaf-rail-label min-w-0 whitespace-nowrap text-start text-micro font-extrabold leading-[1.6]";

function RailButton({ action }: { action: MushafToolRailAction }) {
  const isToggle = action.pressed !== undefined;
  return (
    <ControlTooltip label={action.hint ? `${action.label} — ${action.hint}` : action.label}>
      {(help) => (
        <button
          {...help}
          type="button"
          onClick={(event) => {
            help.onClick?.(event);
            if (action.id === "study") event.currentTarget.focus({ preventScroll: true });
            action.onClick();
          }}
          disabled={action.disabled}
          aria-busy={action.busy}
          aria-label={action.label}
          aria-expanded={action.expanded}
          aria-haspopup={action.id === "study" || action.id === "settings" ? "dialog" : undefined}
          data-testid={action.testId}
          data-mushaf-action={action.id}
          data-tool={action.id}
          {...(isToggle ? { role: "switch" as const, "aria-checked": action.pressed } : {})}
          className={`${RAIL_CELL} ${action.id === "focus" ? "mushaf-rail-focus" : ""} disabled:cursor-not-allowed disabled:opacity-40 hover:bg-current/10`}
        >
          <span className="mushaf-state-icon flex shrink-0 items-center justify-center" aria-hidden="true">
            {action.icon}
          </span>
          <span className={RAIL_LABEL} aria-hidden="true">
            {action.caption ?? action.label}
          </span>
          {(action.pressed || action.expanded) && <span className="mushaf-selected-dot" aria-hidden="true" />}
          <MushafPressFeedback />
        </button>
      )}
    </ControlTooltip>
  );
}

export interface MushafToolRailProps {
  /** Enlarged reading only exposes actions that preserve the enlarged canvas. */
  enlarged?: boolean;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  /** Which edge the rail is pinned to, so the back arrow points out of it. */
  side: "right" | "left";
  compact: boolean;
  /** The bare surah name — the rail has no room for "Surah" as well. */
  surahName: string;
  juzNumber: number;
  pageNumber: number;
  lastPage: number;
  atFirstPage: boolean;
  atLastPage: boolean;
  showWordMeanings: boolean;
  isLoadingWordMeanings: boolean;
  isPageBookmarked: boolean;
  isFullscreen: boolean;
  onBack: () => void;
  onOpenIndex: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleWordMeanings: () => void;
  onTogglePageBookmark: () => void;
  onToggleFullscreen: () => void;
  /** Optional because the standalone reader intentionally has one visible
   * interaction mode; immersive readers may still provide this action. */
  onEnterFocusMode?: () => void;
  onOpenSettings: () => void;
  onOpenBenefit?: () => void;
  onOpenMore?: () => void;
  /** Omitted where the surah has no reviewed recitation to offer. */
  surahAudio?: SurahAudioControl;
  playbackFollowing?: { enabled: boolean; onToggle: () => void };
  /** Omitted on surfaces with no keyboard to describe, which is every phone. */
  onOpenShortcuts?: () => void;
  onComplete?: () => void;
  navigationInHeader?: boolean;
  externalPlayback?: boolean;
  /** Unified options own secondary display/help actions. */
  consolidatedOptions?: boolean;
  onOpenStudy?: () => void;
  studyOpen?: boolean;
}

export function MushafToolRail({
  enlarged = false,
  language,
  direction,
  side,
  compact,
  surahName,
  juzNumber,
  pageNumber,
  lastPage,
  atFirstPage,
  atLastPage,
  showWordMeanings,
  isLoadingWordMeanings,
  isPageBookmarked,
  isFullscreen,
  onBack,
  onOpenIndex,
  onPrevious,
  onNext,
  onToggleWordMeanings,
  onTogglePageBookmark,
  onToggleFullscreen,
  onEnterFocusMode,
  onOpenSettings,
  onOpenBenefit,
  onOpenMore,
  surahAudio,
  playbackFollowing,
  onOpenShortcuts,
  onComplete,
  navigationInHeader = false,
  externalPlayback = false,
  consolidatedOptions = false,
  onOpenStudy,
  studyOpen,
}: MushafToolRailProps) {
  const iconSize = 24;
  // The back arrow points away from the reading surface, which depends on the
  // edge the rail is pinned to rather than on the interface language.
  const backIcon = language === "ar" ? <ArrowRight size={iconSize} /> : <ArrowLeft size={iconSize} />;

  const isReciting = surahAudio?.status === "playing" || surahAudio?.status === "buffering";
  const isPreparingRecitation = surahAudio?.status === "loading" || surahAudio?.status === "buffering";

  const audioTools: MushafToolRailAction[] = [
    ...(playbackFollowing && !consolidatedOptions
      ? [
          {
            id: "follow-recitation",
            label: t(language, "quranListening.follow"),
            caption: t(language, "mushaf.railFollow"),
            icon: <Eye size={iconSize} />,
            pressed: playbackFollowing.enabled,
            onClick: playbackFollowing.onToggle,
            testId: "mushaf-playback-follow",
          },
        ]
      : []),
    ...(surahAudio && !externalPlayback
      ? [
          {
            id: "listen",
            label: `${t(language, isReciting ? "mushaf.pauseAction" : "mushaf.playAction")} — ${t(language, !surahAudio.available ? "reader.audioUnavailable" : isReciting ? "mushaf.pauseRecitation" : "mushaf.listenSurah")}`,
            caption: t(language, isReciting ? "mushaf.pauseAction" : "mushaf.playAction"),
            hint: t(language, "mushaf.keyListen"),
            icon: isReciting ? <Pause size={iconSize} /> : <Play size={iconSize} />,
            onClick: surahAudio.onToggle,
            disabled: !surahAudio.available,
            busy: isPreparingRecitation,
            testId: "mushaf-rail-listen",
          },
        ]
      : []),
  ];

  /** What the reader marks or looks up while reading the page in front of them. */
  const readingTools: MushafToolRailAction[] = [
    {
      id: "page-bookmark",
      label: t(language, "mushaf.bookmarkCurrentPage"),
      caption: t(language, "mushaf.railPageBookmark"),
      icon: <Bookmark size={iconSize} fill={isPageBookmarked ? "currentColor" : "none"} />,
      onClick: onTogglePageBookmark,
      pressed: isPageBookmarked,
      testId: "mushaf-rail-page-bookmark",
    },
    {
      id: "word-meanings",
      label: t(language, "mushaf.difficultWordsInvite"),
      caption: t(language, "mushaf.railMeanings"),
      /* One control, one glyph: the pressed state is carried by the rail
         button itself, so the icon does not have to become a checkmark — a
         third meaning for a control that only has two. */
      icon: <BookOpenText size={iconSize} />,
      onClick: onToggleWordMeanings,
      pressed: showWordMeanings,
      disabled: isLoadingWordMeanings,
      busy: isLoadingWordMeanings,
      testId: "mushaf-difficult-words-switch",
    },
    ...(onOpenStudy
      ? [
          {
            id: "study",
            label: readerOptionsText(language, "resources"),
            caption: readerOptionsText(language, "resourceCaption"),
            icon: <Languages size={iconSize} />,
            onClick: onOpenStudy,
            expanded: studyOpen,
            testId: "mushaf-study-trigger",
          },
        ]
      : []),
  ];

  /** Secondary display and preference actions stay behind one disclosure. */
  const moreTools: MushafToolRailAction[] =
    onOpenMore && !consolidatedOptions
      ? [
          {
            id: "more",
            label: t(language, "mushaf.moreActions"),
            caption: t(language, "common.more"),
            icon: <MoreVertical size={iconSize} />,
            onClick: onOpenMore,
            testId: "mushaf-rail-more",
          },
        ]
      : [];

  const displayTools: MushafToolRailAction[] = [
    ...(onEnterFocusMode && !consolidatedOptions
      ? [
          {
            id: "focus",
            label: t(language, "mushaf.focusModeEnter"),
            caption: t(language, "mushaf.railFocus"),
            icon: <Eye size={iconSize} />,
            onClick: onEnterFocusMode,
            testId: "mushaf-focus-toggle",
          },
        ]
      : []),
    ...(!onOpenMore && !navigationInHeader
      ? [
          {
            id: "fullscreen",
            label: t(language, isFullscreen ? "mushaf.exitFullscreen" : "mushaf.enterFullscreen"),
            caption: t(language, "mushaf.railFullscreen"),
            icon: isFullscreen ? <Minimize size={iconSize} /> : <Maximize size={iconSize} />,
            onClick: onToggleFullscreen,
            testId: "mushaf-fullscreen-toggle",
          },
        ]
      : []),
  ];

  const helpTools: MushafToolRailAction[] =
    onOpenMore && !onOpenShortcuts
      ? [
          {
            id: "settings",
            label: t(language, "mushaf.readingSettings"),
            caption: t(language, "mushaf.railReadingSettings"),
            icon: <SlidersHorizontal size={iconSize} />,
            onClick: onOpenSettings,
            testId: "mushaf-settings-trigger",
          },
        ]
      : [
          ...(onOpenBenefit
            ? [
                {
                  id: "benefit",
                  label: t(language, "reader.referencesButton"),
                  caption: t(language, "reader.referencesButton"),
                  icon: <BookOpen size={iconSize} />,
                  onClick: onOpenBenefit,
                  testId: "mushaf-rail-benefit",
                },
              ]
            : []),
          {
            id: "settings",
            label: t(language, "mushaf.readingSettings"),
            caption: t(language, "mushaf.railReadingSettings"),
            icon: <SlidersHorizontal size={iconSize} />,
            onClick: onOpenSettings,
            testId: "mushaf-settings-trigger",
          },
          ...(onOpenShortcuts
            ? [
                {
                  id: "shortcuts",
                  label: t(language, "mushaf.keyboardTitle"),
                  caption: t(language, "mushaf.railShortcuts"),
                  icon: <HelpCircle size={iconSize} />,
                  onClick: onOpenShortcuts,
                  testId: "mushaf-rail-shortcuts",
                },
              ]
            : []),
        ];

  /**
   * The tools below the page navigation, in bands.
   *
   * The rail had grown to ten controls in one undifferentiated column, where
   * "bookmark this page" sat between "listen" and "word meanings" with nothing
   * saying they answer different questions. Banding them — the recitation,
   * what you mark or look up, how much screen the page gets, then preferences
   * and the keys — gives the column a structure to scan instead of a list to
   * read end to end.
   *
   * Grouped rather than folded into an overflow menu: the rail runs the full
   * height of a landscape screen and is nowhere near running out of room, so
   * hiding half of it behind a further press would cost a click to save space
   * that is not scarce. An empty band renders nothing.
   */
  const toolGroups: { id: string; label: string; actions: MushafToolRailAction[] }[] = [
    { id: "audio", label: t(language, "mushaf.groupAudio"), actions: audioTools },
    { id: "reading", label: t(language, "mushaf.groupReading"), actions: readingTools },
    { id: "display", label: t(language, "mushaf.groupDisplay"), actions: consolidatedOptions ? [] : displayTools },
    {
      id: "help",
      label: t(language, "mushaf.groupSettings"),
      actions: consolidatedOptions
        ? []
        : [...helpTools, ...moreTools].filter((action) => !navigationInHeader || action.id !== "settings"),
    },
  ].filter((group) => group.actions.length > 0);

  if (enlarged) {
    return <RailButton action={readingTools[0]!} />;
  }

  return (
    <div
      dir={direction}
      data-testid="mushaf-tool-rail"
      data-rail-side={side}
      className="mushaf-tool-rail flex shrink-0 flex-col items-stretch overflow-y-auto overscroll-contain"
      style={{ width: compact ? MUSHAF_RAIL_WIDTH.compact : MUSHAF_RAIL_WIDTH.regular }}
      // Deliberately a group, not a toolbar: `toolbar` promises roving arrow-key
      // focus between its controls, and in this reader the arrow keys turn the
      // page. Claiming the role and then not honouring it is the worse of the
      // two, so the rail asks for nothing it does not implement.
      role="group"
      aria-label={t(language, "mushaf.toolbar")}
    >
      {!navigationInHeader && (
        <RailButton
          action={{
            id: "back",
            label: t(language, "common.back"),
            icon: backIcon,
            onClick: onBack,
            testId: "mushaf-rail-back",
          }}
        />
      )}

      {/* The reader's place: which surah, which juz, opened for navigation. */}
      {!navigationInHeader && (
        <button
          type="button"
          onClick={onOpenIndex}
          className={`${RAIL_CELL} arabic-ui px-1 hover:bg-current/10`}
          aria-label={t(language, "mushaf.indexTitle")}
          data-testid="mushaf-rail-index"
        >
          <span className={RAIL_LABEL} dir="auto">
            {surahName}
          </span>
          <span className="text-micro font-bold leading-[1.6] opacity-70">
            {t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}
          </span>
        </button>
      )}

      {/* Owner direction contract: Previous points right and Next points left
          in both languages, matching their keyboard hints. */}
      {!navigationInHeader && (
        <nav className="mushaf-rail-group" aria-label={t(language, "mushaf.pageNavigation")}>
          <RailButton
            action={{
              id: "previous",
              label: t(language, "common.previous"),
              hint: t(language, "mushaf.keyPrevious"),
              icon: <ChevronRight size={iconSize} />,
              onClick: onPrevious,
              disabled: atFirstPage,
              testId: "mushaf-rail-previous",
            }}
          />
          {/* No numeral here. Every page prints its own folio inside its frame,
            so repeating one in the rail said the same thing twice — and beside
            a two-page spread it named only one of them, which is worse than
            saying nothing. The count stays available to assistive tech. */}
          <p className="sr-only" data-testid="mushaf-rail-page">
            {t(language, "mushaf.pageOfTotal", {
              page: formatNumerals(pageNumber, language),
              total: formatNumerals(lastPage, language),
            })}
          </p>
          {atLastPage && onComplete ? (
            <RailButton
              action={{
                id: "complete",
                label: t(language, "reader.immersiveComplete"),
                caption: t(language, "reader.immersiveComplete"),
                hint: t(language, "mushaf.keyNext"),
                icon: <CheckCircle2 size={iconSize} />,
                onClick: onComplete,
                testId: "mushaf-immersive-return",
              }}
            />
          ) : (
            <RailButton
              action={{
                id: "next",
                label: t(language, "common.next"),
                hint: t(language, "mushaf.keyNext"),
                icon: <ChevronLeft size={iconSize} />,
                onClick: onNext,
                disabled: atLastPage,
                testId: "mushaf-rail-next",
              }}
            />
          )}
        </nav>
      )}
      {navigationInHeader && atLastPage && onComplete && (
        <RailButton
          action={{
            id: "complete",
            label: t(language, "reader.immersiveComplete"),
            caption: t(language, "reader.immersiveComplete"),
            icon: <CheckCircle2 size={iconSize} />,
            onClick: onComplete,
            testId: "mushaf-immersive-return",
          }}
        />
      )}

      {toolGroups.map((group) => (
        <div key={group.id} className="mushaf-rail-band" data-band={group.id}>
          <span className="mushaf-rail-band-label" aria-hidden="true">
            {group.label}
          </span>
          <div className="mushaf-rail-group" role="group" aria-label={group.label}>
            {group.actions.map((action) => (
              <RailButton key={action.id} action={action} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
