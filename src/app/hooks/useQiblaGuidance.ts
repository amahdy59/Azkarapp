import { useEffect, useMemo, useRef, useState } from "react";
import { getMagneticDeclination } from "../content/geomagnetic";
import { vibrateIfEnabled } from "../motionPreferences";
import { getKaabaDistance, getQiblaBearing, getQiblaTurn, getValidCoordinates, type QiblaCoordinates } from "../qibla";
import { useNow } from "./useNow";
import { useQiblaCompass, type CompassStatus } from "./useQiblaCompass";

export type QiblaCompassState = ReturnType<typeof useQiblaCompass>;

export type QiblaCoordinatesInput = {
  latitude?: number | null;
  longitude?: number | null;
  altitude?: number | null;
} | null;

export type UseQiblaGuidanceOptions = {
  locationSettings?: QiblaCoordinatesInput;
  deviceLocation?: QiblaCoordinates | null;
  enabled: boolean;
  hapticFeedback?: boolean;
};

export type QiblaGuidanceState = {
  savedCoordinates: QiblaCoordinates | null;
  coordinates: QiblaCoordinates | null;
  declination: number | null;
  compass: QiblaCompassState;
  bearing: number | null;
  distanceKm: number | null;
  live: boolean;
  turn: number | null;
  rawTurn: number | null;
  nearTarget: boolean;
  aligned: boolean;
  knownAccuracy: boolean;
  status: CompassStatus;
};

/**
 * Derives magnetic declination, compass stream, Qiblah bearing, shortest turn angle,
 * and confirmed alignment state without duplicating sensor or alignment logic across screens.
 */
export function useQiblaGuidance({
  locationSettings,
  deviceLocation = null,
  enabled,
  hapticFeedback = false,
}: UseQiblaGuidanceOptions): QiblaGuidanceState {
  const [aligned, setAligned] = useState(false);
  const alignmentArmed = useRef(true);
  const dayKey = useNow().toISOString().slice(0, 10);

  const savedCoordinates = getValidCoordinates(locationSettings);
  const coordinates = deviceLocation ?? savedCoordinates;
  const latitude = coordinates?.latitude;
  const longitude = coordinates?.longitude;
  const altitude = coordinates?.altitude ?? 0;

  const declination = useMemo(
    () =>
      latitude !== undefined && longitude !== undefined
        ? getMagneticDeclination(latitude, longitude, new Date(`${dayKey}T00:00:00Z`), altitude)
        : null,
    [latitude, longitude, dayKey, altitude],
  );

  const compass = useQiblaCompass(declination, enabled);
  const bearing = coordinates ? getQiblaBearing(coordinates.latitude, coordinates.longitude) : null;
  const distanceKm = coordinates ? getKaabaDistance(coordinates.latitude, coordinates.longitude) : null;
  const live = enabled && compass.status === "live" && compass.reading !== null;
  const turn = bearing !== null && live && compass.reading ? getQiblaTurn(bearing, compass.reading.heading) : null;
  const rawTurn =
    bearing !== null && live && compass.reading ? getQiblaTurn(bearing, compass.reading.rawHeading) : null;
  const nearTarget = turn !== null && rawTurn !== null && Math.abs(turn) <= 3 && Math.abs(rawTurn) <= 3;
  const knownAccuracy = Boolean(
    live && compass.reading && compass.reading.accuracy !== null && compass.reading.accuracy !== undefined,
  );
  const leftAlignment = !live || rawTurn === null || Math.abs(rawTurn) > 5;

  useEffect(() => {
    if (leftAlignment) alignmentArmed.current = true;
  }, [leftAlignment]);

  useEffect(() => {
    setAligned(false);
    if (!enabled || !nearTarget || !knownAccuracy) return;
    const timer = window.setTimeout(() => {
      setAligned(true);
      if (alignmentArmed.current) {
        vibrateIfEnabled(hapticFeedback, 15);
        alignmentArmed.current = false;
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [enabled, nearTarget, knownAccuracy, hapticFeedback]);

  return {
    savedCoordinates,
    coordinates,
    declination,
    compass,
    bearing,
    distanceKm,
    live,
    turn,
    rawTurn,
    nearTarget,
    aligned,
    knownAccuracy,
    status: compass.status,
  };
}
