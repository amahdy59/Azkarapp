import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getQiblaBearing, getValidCoordinates } from "../qibla";
import { useQiblaGuidance } from "./useQiblaGuidance";

type TestOrientationEvent = Event & {
  alpha?: number;
  beta?: number;
  gamma?: number;
  absolute?: boolean;
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
};

function emitCompassHeading(magneticHeading: number, accuracy: number | null = 4, eventType = "deviceorientation") {
  const event = new Event(eventType) as TestOrientationEvent;
  if (eventType === "deviceorientation") {
    event.webkitCompassHeading = magneticHeading;
    if (accuracy !== null) event.webkitCompassAccuracy = accuracy;
  } else {
    event.absolute = true;
    event.alpha = (360 - magneticHeading) % 360;
    event.beta = 0;
    event.gamma = 0;
  }
  window.dispatchEvent(event);
}

describe("getValidCoordinates", () => {
  it("returns finite coordinates within geographic bounds", () => {
    expect(getValidCoordinates({ latitude: 30.0444, longitude: 31.2357, altitude: 25 })).toEqual({
      latitude: 30.0444,
      longitude: 31.2357,
      altitude: 25,
    });
    expect(getValidCoordinates({ latitude: 30.0444, longitude: 31.2357, altitude: null })).toEqual({
      latitude: 30.0444,
      longitude: 31.2357,
    });
  });

  it("rejects missing, non-finite, or out-of-range coordinates", () => {
    expect(getValidCoordinates(null)).toBeNull();
    expect(getValidCoordinates({ latitude: Number.NaN, longitude: 31.2 })).toBeNull();
    expect(getValidCoordinates({ latitude: 95, longitude: 31.2 })).toBeNull();
    expect(getValidCoordinates({ latitude: 30, longitude: -181 })).toBeNull();
    expect(getValidCoordinates({ latitude: 30 })).toBeNull();
  });
});

describe("useQiblaGuidance", () => {
  const originalOrientation = window.DeviceOrientationEvent;
  const originalSecureContext = window.isSecureContext;
  const originalVibrate = navigator.vibrate;

  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(window, "isSecureContext", { value: true, configurable: true });
    Object.defineProperty(window, "DeviceOrientationEvent", {
      value: function DeviceOrientationEvent() {},
      configurable: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(window, "DeviceOrientationEvent", { value: originalOrientation, configurable: true });
    Object.defineProperty(window, "isSecureContext", { value: originalSecureContext, configurable: true });
    Object.defineProperty(navigator, "vibrate", { value: originalVibrate, configurable: true });
  });

  it("does not listen when disabled and cleans up confirmation on pause/disable", () => {
    const addSpy = vi.spyOn(window, "addEventListener");
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });

    const cairo = { latitude: 30.0444, longitude: 31.2357 };
    const { result, rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) =>
        useQiblaGuidance({
          locationSettings: cairo,
          enabled,
          hapticFeedback: true,
        }),
      { initialProps: { enabled: false } },
    );

    expect(result.current.status).toBe("off");
    expect(result.current.live).toBe(false);
    expect(result.current.aligned).toBe(false);
    expect(
      addSpy.mock.calls.some(([type]) => type === "deviceorientation" || type === "deviceorientationabsolute"),
    ).toBe(false);

    rerender({ enabled: true });
    const magneticTarget = getQiblaBearing(cairo.latitude, cairo.longitude) - (result.current.declination ?? 0);

    act(() => {
      emitCompassHeading(magneticTarget, 4);
    });
    expect(result.current.live).toBe(true);
    expect(result.current.aligned).toBe(false);

    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(result.current.aligned).toBe(true);
    expect(vibrate).toHaveBeenCalledTimes(1);

    // Turning past 5 degrees re-arms haptic only once back near target after dwell.
    act(() => {
      for (let i = 0; i < 6; i++) {
        emitCompassHeading(magneticTarget - 35, 4);
      }
    });
    expect(result.current.aligned).toBe(false);

    // Disabling immediately clears live status and alignment.
    rerender({ enabled: false });
    expect(result.current.status).toBe("off");
    expect(result.current.live).toBe(false);
    expect(result.current.aligned).toBe(false);
  });

  it("never confirms alignment when reported compass accuracy is unknown", () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
    const cairo = { latitude: 30.0444, longitude: 31.2357 };

    const { result } = renderHook(() =>
      useQiblaGuidance({
        locationSettings: cairo,
        enabled: true,
        hapticFeedback: true,
      }),
    );

    const magneticTarget = getQiblaBearing(cairo.latitude, cairo.longitude) - (result.current.declination ?? 0);

    act(() => {
      emitCompassHeading(magneticTarget, null, "deviceorientationabsolute");
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current.live).toBe(true);
    expect(result.current.knownAccuracy).toBe(false);
    expect(result.current.aligned).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
  });
});
