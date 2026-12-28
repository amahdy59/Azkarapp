import { useId } from "react";
import { Locate, MapPin } from "./icons";
import { Button } from "./ui/button";
import { ControlTooltip } from "./ControlTooltip";
import { t } from "../i18n";
import type { AppLanguage } from "../types";

export function HomeLocationRow({
  language,
  name,
  compactName,
  compact = false,
  onGlass = false,
  deviceLocation,
  locating,
  onSelect,
  onRefresh,
}: {
  language: AppLanguage;
  name?: string;
  compactName?: string;
  compact?: boolean;
  onGlass?: boolean;
  deviceLocation: boolean;
  locating: boolean;
  onSelect?: () => void;
  onRefresh?: (trigger: HTMLButtonElement) => void;
}) {
  const descriptionId = useId();
  const label = name?.trim() || t(language, deviceLocation ? "qibla.deviceLocation" : "qibla.savedLocation");
  const changeLabel = `${t(language, "home.chooseLocation")}: ${label}`;
  const locateLabel = t(language, locating ? "qibla.locating" : "qibla.useCurrentLocation");
  return (
    <div className="home-location" data-testid="home-location">
      <div className="home-location-row">
        <Button
          variant="ghost"
          size="sm"
          onClick={onSelect}
          disabled={!onSelect}
          className={`home-location-change ${onGlass && !compact ? "hero-glass home-glass-surface" : ""}`}
          aria-label={changeLabel}
          aria-describedby={descriptionId}
          title={changeLabel}
        >
          <MapPin className="home-location-pin" size={16} aria-hidden="true" />
          <span className="home-location-text">
            {!compact && (
              <span className="home-location-label" aria-hidden="true">
                {t(language, "qibla.locationTitle")}
              </span>
            )}
            <span className="home-location-caption" data-testid="home-location-caption">
              {compact ? compactName?.trim() || label : label}
            </span>
          </span>
        </Button>
        {!compact && (
          <ControlTooltip label={locateLabel} direction={language === "ar" ? "rtl" : "ltr"} side="bottom">
            {(tooltipProps) => (
              <Button
                {...tooltipProps}
                size="icon"
                variant="ghost"
                className={`home-location-detect ${onGlass ? "hero-glass home-glass-surface" : ""}`}
                disabled={locating || !onRefresh}
                aria-busy={locating}
                onClick={(event) => {
                  tooltipProps.onClick?.(event);
                  onRefresh?.(event.currentTarget);
                }}
                data-home-location-refresh
                aria-label={locateLabel}
                title={locateLabel}
              >
                <Locate size={18} aria-hidden="true" />
              </Button>
            )}
          </ControlTooltip>
        )}
      </div>
      <span className="sr-only" id={descriptionId}>
        {t(language, deviceLocation ? "home.devicePrayerLocation" : "qibla.savedLocation")}
      </span>
      <span className="sr-only" role="status">
        {locating ? locateLabel : ""}
      </span>
    </div>
  );
}
