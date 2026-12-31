import { formatNumerals } from "../formatting";
import type { CompassStatus } from "../hooks/useQiblaCompass";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { ControlTooltip } from "./ControlTooltip";
import { AlertTriangle, Check, ChevronNext, Compass, ExpandCorners, MapPin } from "./icons";

export type HomeQiblaVisualState =
  | "initial"
  | "permissionRequired"
  | "waiting"
  | "live"
  | "aligned"
  | "uncertain"
  | "missingCoordinates"
  | "unavailable";

export type HomeQiblaControlProps = {
  language: AppLanguage;
  hasCoordinates: boolean;
  active: boolean;
  requesting?: boolean;
  status: CompassStatus;
  turn: number | null;
  aligned: boolean;
  onGlass?: boolean;
  compact?: boolean;
  inline?: boolean;
  onActivate: () => void;
  onRequestPermission: () => void;
  onOpenFullQibla: () => void;
};

type DerivedControlState = {
  visualState: HomeQiblaVisualState;
  statusText: string;
  announcement: string;
  accessibleName: string;
  isExpandable: boolean;
};

function resolveControlState({
  language,
  hasCoordinates,
  active,
  status,
  turn,
  aligned,
}: Pick<
  HomeQiblaControlProps,
  "language" | "hasCoordinates" | "active" | "status" | "turn" | "aligned"
>): DerivedControlState {
  if (!hasCoordinates) {
    const statusText = t(language, "qibla.homeLocationNeeded");
    return {
      visualState: "missingCoordinates",
      statusText,
      announcement: "",
      accessibleName: t(language, "qibla.homeOpenLocationAction", { status: statusText }),
      isExpandable: false,
    };
  }

  if (!active) {
    const statusText = t(language, "qibla.showDirection");
    return {
      visualState: "initial",
      statusText,
      announcement: "",
      accessibleName: t(language, "qibla.homeActivateAction", { status: statusText }),
      isExpandable: false,
    };
  }

  if (status === "permissionRequired") {
    const statusText = t(language, "qibla.homePermissionNeeded");
    return {
      visualState: "permissionRequired",
      statusText,
      announcement: statusText,
      accessibleName: t(language, "qibla.homePermissionAction", { status: statusText }),
      isExpandable: false,
    };
  }

  if (status === "waiting" || status === "off") {
    const statusText = t(language, "qibla.compassWaitingShort");
    return {
      visualState: "waiting",
      statusText,
      announcement: statusText,
      accessibleName: t(language, "qibla.homeOpenFullAction", { status: statusText }),
      isExpandable: true,
    };
  }

  if (status === "poor" || status === "stale" || status === "paused") {
    const statusText =
      status === "paused" ? t(language, "qibla.compassPausedShort") : t(language, "qibla.homeUncertain");
    return {
      visualState: "uncertain",
      statusText,
      announcement: statusText,
      accessibleName: t(language, "qibla.homeOpenFullAction", { status: statusText }),
      isExpandable: true,
    };
  }

  if (
    status === "denied" ||
    status === "unsupported" ||
    status === "referenceUnavailable" ||
    status === "unavailable"
  ) {
    const statusText =
      status === "denied"
        ? t(language, "qibla.compassDeniedShort")
        : status === "referenceUnavailable"
          ? t(language, "qibla.referenceUnavailableShort")
          : t(language, "qibla.homeUnavailable");
    return {
      visualState: "unavailable",
      statusText,
      announcement: statusText,
      accessibleName: t(language, "qibla.homeOpenFullAction", { status: statusText }),
      isExpandable: true,
    };
  }

  if (aligned) {
    const statusText = t(language, "qibla.homeAligned");
    return {
      visualState: "aligned",
      statusText,
      announcement: statusText,
      accessibleName: t(language, "qibla.homeOpenFullAction", { status: statusText }),
      isExpandable: true,
    };
  }

  const roundedTurn = turn === null ? null : Math.round(turn);
  if (roundedTurn === null || roundedTurn === 0) {
    const statusText = t(language, "qibla.holdSteady");
    return {
      visualState: "live",
      statusText,
      announcement: statusText,
      accessibleName: t(language, "qibla.homeOpenFullAction", { status: statusText }),
      isExpandable: true,
    };
  }

  const degrees = formatNumerals(Math.abs(roundedTurn), language);
  const statusText =
    roundedTurn > 0
      ? t(language, "qibla.turnRightCompact", { degrees })
      : t(language, "qibla.turnLeftCompact", { degrees });
  const announcement = roundedTurn > 0 ? t(language, "qibla.turnRightShort") : t(language, "qibla.turnLeftShort");
  return {
    visualState: "live",
    statusText,
    announcement,
    accessibleName: t(language, "qibla.homeOpenFullAction", { status: statusText }),
    isExpandable: true,
  };
}

function HomeMiniQiblaDial({
  visualState,
  turn,
  status,
}: {
  visualState: HomeQiblaVisualState;
  turn: number | null;
  status: CompassStatus;
}) {
  const showNeedle = (visualState === "live" || visualState === "aligned") && turn !== null && Number.isFinite(turn);
  const rotation = visualState === "aligned" ? 0 : (turn ?? 0);
  const symbol = visualState === "uncertain" ? (status === "paused" ? "paused" : "calibrate") : visualState;
  return (
    <svg
      viewBox="0 0 36 36"
      className="home-qibla-mini-dial size-11"
      aria-hidden="true"
      data-testid="home-qibla-mini-dial"
      data-dial-state={symbol}
    >
      <circle
        cx="18"
        cy="18"
        r="16.2"
        fill="var(--foreground)"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeOpacity={showNeedle ? "0.8" : "0.52"}
        strokeWidth="1.4"
      />
      <circle
        cx="18"
        cy="18"
        r="13.8"
        fill="none"
        stroke="currentColor"
        strokeOpacity={showNeedle ? "0.38" : "0.18"}
        strokeWidth="0.65"
      />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d={i % 2 === 0 ? "M18 3.1v3.2" : "M18 3.8v1.9"}
          transform={`rotate(${i * 45} 18 18)`}
          stroke={i % 2 === 0 ? "var(--foreground)" : "var(--muted-foreground)"}
          strokeOpacity={i % 2 === 0 ? "0.85" : "0.55"}
          strokeWidth={i % 2 === 0 ? "1.35" : "0.95"}
          strokeLinecap="round"
        />
      ))}
      <path d="M16.1 1.3h3.8L18 4.4Z" fill="var(--foreground)" data-testid="home-qibla-top-marker" />
      {showNeedle ? (
        <g data-testid="home-qibla-mini-needle" transform={`rotate(${rotation} 18 18)`}>
          <path d="M18 6.8 21.8 18 18 16.6 14.2 18Z" fill="currentColor" />
          <path d="M18 6.8v9.8l-3.8 1.4Z" fill="var(--foreground)" fillOpacity="0.28" />
          <path d="M18 29.2 14.2 18 18 19.4 21.8 18Z" fill="var(--foreground)" />
          <circle cx="18" cy="18" r="2" fill="var(--card)" stroke="currentColor" strokeWidth="0.9" />
          <g data-testid="home-qibla-target">
            <circle cx="18" cy="5.2" r="3.4" fill="var(--card)" stroke="currentColor" strokeWidth="0.85" />
            <path d="m15.7 4.1 2.3-.8 2.3.8v2.2L18 7.4l-2.3-1.1Z" fill="currentColor" />
            <path d="m15.7 4.1 2.3.8 2.3-.8M18 4.9v2.5" fill="none" stroke="var(--card)" strokeWidth="0.45" />
          </g>
        </g>
      ) : (
        <g
          data-testid="home-qibla-state-symbol"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {symbol === "waiting" ? (
            <g fill="currentColor" stroke="none">
              <circle cx="12.5" cy="18" r="1.4" />
              <circle cx="18" cy="18" r="1.4" />
              <circle cx="23.5" cy="18" r="1.4" />
            </g>
          ) : symbol === "permissionRequired" ? (
            <>
              <rect x="12" y="16" width="12" height="9" rx="2.2" />
              <path d="M14.5 16v-3.5a3.5 3.5 0 0 1 7 0V16" />
            </>
          ) : symbol === "missingCoordinates" ? (
            <>
              <path d="M18 26.2s6.8-6.4 6.8-11a6.8 6.8 0 0 0-13.6 0c0 4.6 6.8 11 6.8 11Z" />
              <circle cx="18" cy="15" r="2.3" />
            </>
          ) : symbol === "paused" ? (
            <path d="M14.5 11.5v13m7-13v13" />
          ) : symbol === "calibrate" ? (
            <>
              <path d="m18 9.2 8.8 15.6H9.2Z" />
              <path d="M18 14.8v4.6m0 2.4v.2" />
            </>
          ) : symbol === "unavailable" ? (
            <>
              <circle cx="18" cy="18" r="7.5" />
              <path d="m12.7 23.3 10.6-10.6" />
            </>
          ) : (
            <path d="m14.8 11.4 9.8 6.6-9.8 6.6Z" />
          )}
        </g>
      )}
      {visualState === "aligned" && (
        <g data-testid="home-qibla-aligned-mark">
          <circle cx="28" cy="28" r="5.2" fill="var(--card)" stroke="currentColor" strokeWidth="0.9" />
          <path
            d="m25.3 28 1.7 1.8 3.6-3.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}

function HomeKaabaMark() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="home-qibla-kaaba-mark size-11"
      aria-hidden="true"
      data-testid="home-qibla-kaaba-mark"
    >
      <defs>
        <linearGradient id="home-kaaba-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--foreground)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--muted-foreground)" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="home-kaaba-face" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--background)" />
          <stop offset="1" stopColor="var(--foreground)" stopOpacity="0.82" />
        </linearGradient>
      </defs>
      <circle
        cx="18"
        cy="18"
        r="16"
        fill="var(--foreground)"
        fillOpacity="0.06"
        stroke="var(--primary)"
        strokeWidth="1.1"
      />
      <path
        d="m8.2 12.4 10-4.3 9.6 4.1-9.9 4.5Z"
        fill="url(#home-kaaba-top)"
        stroke="var(--border)"
        strokeWidth="0.55"
      />
      <path d="m8.2 12.4 9.7 4.3v11.4l-9.7-4.4Z" fill="var(--background)" stroke="var(--border)" strokeWidth="0.55" />
      <path
        d="m17.9 16.7 9.9-4.5v11.5l-9.9 4.4Z"
        fill="url(#home-kaaba-face)"
        stroke="var(--border)"
        strokeWidth="0.55"
      />
      <path d="m8.5 14.2 9.5 4.2 9.4-4.3v2.1l-9.4 4.2-9.5-4.1Z" fill="var(--primary)" fillOpacity="0.82" />
      <path d="m17.1 21.1 2.1-1v5.1l-2.1 1Z" fill="var(--primary)" />
      <path
        d="m18 8.4 9.2 3.9-9.3 4.2-9.1-4Z"
        fill="none"
        stroke="var(--primary)"
        strokeOpacity="0.65"
        strokeWidth="0.45"
      />
    </svg>
  );
}

/**
 * Home Qiblah entry point; the compact strip keeps the full state in its accessible name.
 */
export function HomeQiblaControl({
  language,
  hasCoordinates,
  active,
  requesting = false,
  status,
  turn,
  aligned,
  onGlass = false,
  compact = false,
  inline = false,
  onActivate,
  onRequestPermission,
  onOpenFullQibla,
}: HomeQiblaControlProps) {
  const derived = resolveControlState({ language, hasCoordinates, active, status, turn, aligned });

  const handleClick = () => {
    if (!hasCoordinates) {
      onOpenFullQibla();
      return;
    }
    if (!active) {
      onActivate();
      return;
    }
    if (status === "permissionRequired") {
      if (!requesting) onRequestPermission();
      return;
    }
    onOpenFullQibla();
  };

  const showDial =
    derived.visualState === "waiting" || derived.visualState === "live" || derived.visualState === "aligned";
  const compactStatus =
    derived.visualState === "waiting"
      ? t(language, "qibla.homeWaitingShort")
      : derived.visualState === "uncertain"
        ? t(language, status === "paused" ? "qibla.compassPausedShort" : "qibla.homeCalibrateShort")
        : derived.visualState === "permissionRequired"
          ? t(language, "qibla.homeEnableShort")
          : derived.visualState === "missingCoordinates"
            ? t(language, "qibla.homeSetLocationShort")
            : derived.visualState === "unavailable"
              ? t(language, "qibla.homeOpenShort")
              : derived.statusText;
  const showGlyph = inline || !compact || derived.visualState === "live" || derived.visualState === "aligned";
  const inlineTooltip =
    derived.visualState === "permissionRequired" ||
    derived.visualState === "missingCoordinates" ||
    (derived.visualState === "uncertain" && status !== "paused")
      ? compactStatus
      : `${t(language, "qibla.title")} · ${compactStatus}`;

  const renderControl = (
    tooltipProps?: Parameters<Parameters<typeof ControlTooltip<HTMLButtonElement>>[0]["children"]>[0],
  ) => (
    <button
      {...tooltipProps}
      type="button"
      data-testid="home-qibla-control"
      data-qibla-state={derived.visualState}
      data-compact={compact || undefined}
      data-inline={inline || undefined}
      data-qibla-aligned={derived.visualState === "aligned" ? "true" : undefined}
      aria-label={derived.accessibleName}
      aria-busy={requesting || undefined}
      onClick={(event) => {
        tooltipProps?.onClick?.(event);
        handleClick();
      }}
      className={`home-qibla-control ui-action-cue ${onGlass ? "hero-glass home-glass-surface" : ""}`}
    >
      {showGlyph && (
        <span className="home-qibla-glyph" aria-hidden="true">
          {derived.visualState === "permissionRequired" || derived.visualState === "unavailable" ? (
            <HomeKaabaMark />
          ) : inline || showDial ? (
            <HomeMiniQiblaDial visualState={derived.visualState} turn={turn} status={status} />
          ) : derived.visualState === "uncertain" ? (
            <AlertTriangle size={18} />
          ) : derived.visualState === "missingCoordinates" ? (
            <MapPin size={18} />
          ) : (
            <Compass size={19} />
          )}
        </span>
      )}
      <span className={`home-qibla-copy ${inline ? "sr-only" : ""}`}>
        <span className="home-qibla-title text-foreground">{t(language, "qibla.title")}</span>
        <span
          className={`home-qibla-status text-muted-foreground ${derived.visualState === "live" ? "tabular-nums" : ""}`}
          data-testid="home-qibla-status"
        >
          {derived.visualState === "aligned" && <Check size={14} className="shrink-0" aria-hidden="true" />}
          <span>{compact ? compactStatus : derived.statusText}</span>
        </span>
      </span>
      <span className="home-qibla-trail" aria-hidden="true">
        {derived.isExpandable ? <ExpandCorners size={16} /> : <ChevronNext size={16} />}
      </span>
    </button>
  );

  return (
    <div className="home-qibla-slot">
      {inline ? (
        <ControlTooltip label={inlineTooltip} side="bottom" direction={language === "ar" ? "rtl" : "ltr"}>
          {(tooltipProps) => renderControl(tooltipProps)}
        </ControlTooltip>
      ) : (
        renderControl()
      )}
      <span className="sr-only" role="status" aria-live="polite" data-testid="home-qibla-announcement">
        {derived.announcement}
      </span>
    </div>
  );
}
