import { formatNumerals } from "../formatting";
import type { CompassStatus } from "../hooks/useQiblaCompass";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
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
      className="home-qibla-mini-dial size-9"
      aria-hidden="true"
      data-testid="home-qibla-mini-dial"
      data-dial-state={symbol}
    >
      <circle
        cx="18"
        cy="18"
        r="16"
        fill="var(--foreground)"
        fillOpacity="0.04"
        stroke="var(--muted-foreground)"
        strokeWidth="1.1"
      />
      <circle
        cx="18"
        cy="18"
        r="14.5"
        fill="none"
        stroke="currentColor"
        strokeOpacity={showNeedle ? "0.45" : "0.18"}
        strokeWidth="0.5"
      />
      {Array.from({ length: 24 }, (_, i) => (
        <path
          key={i}
          d={i % 6 === 0 ? "M18 3.5v3" : "M18 4v1.5"}
          transform={`rotate(${i * 15} 18 18)`}
          stroke="var(--muted-foreground)"
          strokeOpacity={i % 6 === 0 ? "0.85" : "0.45"}
          strokeWidth={i % 6 === 0 ? "1" : "0.6"}
        />
      ))}
      <path d="M16.7 1.8h2.6L18 4Z" fill="var(--foreground)" data-testid="home-qibla-top-marker" />
      {showNeedle ? (
        <g data-testid="home-qibla-mini-needle" transform={`rotate(${rotation} 18 18)`}>
          <path d="M18 7.5 21.2 18 18 16.9 14.8 18Z" fill="currentColor" />
          <path d="M18 7.5v9.4l-3.2 1.1Z" fill="var(--foreground)" fillOpacity="0.3" />
          <path d="M18 28.5 14.8 18 18 19.1 21.2 18Z" fill="var(--foreground)" />
          <circle cx="18" cy="18" r="1.8" fill="var(--card)" stroke="currentColor" strokeWidth="0.8" />
          <g data-testid="home-qibla-target">
            <circle cx="18" cy="5" r="3.1" fill="var(--card)" stroke="currentColor" strokeWidth="0.7" />
            <path d="m15.9 4 2.1-.7 2.1.7v2L18 7l-2.1-1Z" fill="currentColor" />
            <path d="m15.9 4 2.1.7 2.1-.7M18 4.7V7" fill="none" stroke="var(--card)" strokeWidth="0.4" />
          </g>
        </g>
      ) : (
        <g
          data-testid="home-qibla-state-symbol"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {symbol === "waiting" ? (
            <g fill="currentColor" stroke="none">
              <circle cx="13" cy="18" r="1" />
              <circle cx="18" cy="18" r="1" />
              <circle cx="23" cy="18" r="1" />
            </g>
          ) : symbol === "permissionRequired" ? (
            <>
              <rect x="13" y="16" width="10" height="8" rx="2" />
              <path d="M15 16v-3a3 3 0 0 1 6 0v3" />
            </>
          ) : symbol === "missingCoordinates" ? (
            <>
              <path d="M18 25s6-6 6-10a6 6 0 0 0-12 0c0 4 6 10 6 10Z" />
              <circle cx="18" cy="15" r="2" />
            </>
          ) : symbol === "paused" ? (
            <path d="M15 12v12m6-12v12" />
          ) : symbol === "calibrate" ? (
            <>
              <path d="m18 10 8 14H10Z" />
              <path d="M18 15v4m0 2v.2" />
            </>
          ) : symbol === "unavailable" ? (
            <>
              <circle cx="18" cy="18" r="7" />
              <path d="m13 23 10-10" />
            </>
          ) : (
            <path d="m15 12 9 6-9 6Z" />
          )}
        </g>
      )}
      {visualState === "aligned" && (
        <g data-testid="home-qibla-aligned-mark">
          <circle cx="28" cy="28" r="5" fill="var(--card)" stroke="currentColor" strokeWidth="0.8" />
          <path
            d="m25.5 28 1.6 1.7 3.4-3.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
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

  return (
    <div className="home-qibla-slot">
      <button
        type="button"
        data-testid="home-qibla-control"
        data-qibla-state={derived.visualState}
        data-compact={compact || undefined}
        data-inline={inline || undefined}
        data-qibla-aligned={derived.visualState === "aligned" ? "true" : undefined}
        aria-label={derived.accessibleName}
        title={inline ? derived.accessibleName : undefined}
        aria-busy={requesting || undefined}
        onClick={handleClick}
        className={`home-qibla-control ui-action-cue ${onGlass ? "hero-glass home-glass-surface" : ""}`}
      >
        {showGlyph && (
          <span className="home-qibla-glyph" aria-hidden="true">
            {inline || showDial ? (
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
        {inline && (
          <span aria-hidden="true" className="home-qibla-inline-title">
            <span>{t(language, "qibla.title")}</span>
            <span className="home-qibla-inline-status">
              {derived.visualState === "unavailable" ? t(language, "qibla.staticLabel") : compactStatus}
            </span>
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
      <span className="sr-only" role="status" aria-live="polite" data-testid="home-qibla-announcement">
        {derived.announcement}
      </span>
    </div>
  );
}
