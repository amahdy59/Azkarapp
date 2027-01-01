import { useId } from "react";
import { Calendar, MapPin } from "./icons";
import { Button } from "./ui/button";
import { t } from "../i18n";
import type { AppLanguage } from "../types";

export function HomeLocationRow({
  language,
  name,
  compactName,
  compact = false,
  onGlass = false,
  deviceLocation,
  onSelect,
  onOpenPrayerTimes,
}: {
  language: AppLanguage;
  name?: string;
  compactName?: string;
  compact?: boolean;
  onGlass?: boolean;
  deviceLocation: boolean;
  onSelect?: () => void;
  onOpenPrayerTimes?: () => void;
}) {
  const descriptionId = useId();
  const label = name?.trim() || t(language, deviceLocation ? "qibla.deviceLocation" : "qibla.savedLocation");
  const changeLabel = `${t(language, "home.chooseLocation")}: ${label}`;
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
            <span className="home-location-caption" data-testid="home-location-caption">
              {compact ? compactName?.trim() || label : label}
            </span>
          </span>
        </Button>
        {!compact && onOpenPrayerTimes && (
          <Button
            size="icon"
            aria-haspopup="dialog"
            variant="ghost"
            className={`home-location-times ${onGlass ? "hero-glass home-glass-surface" : ""}`}
            data-testid="home-prayer-timetable-top-trigger"
            aria-label={t(language, "home.viewPrayerTimetable")}
            title={t(language, "home.viewPrayerTimetable")}
            onClick={onOpenPrayerTimes}
          >
            <Calendar size={18} aria-hidden="true" />
          </Button>
        )}
      </div>
      <span className="sr-only" id={descriptionId}>
        {t(language, deviceLocation ? "home.devicePrayerLocation" : "qibla.savedLocation")}
      </span>
    </div>
  );
}
