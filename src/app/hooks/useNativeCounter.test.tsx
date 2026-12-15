import { useCallback, useState } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useNativeCounter } from "./useNativeCounter";
import { DEFAULT_APP_STATE, loadAppState } from "../state";
import { getProgressDayKey } from "../progress";
import { AUTHENTIC_AZKAR_COLLECTION } from "../content/authenticAzkar";

const native = vi.hoisted(() => ({
  start: vi.fn(),
  take: vi.fn(),
  acknowledge: vi.fn(),
  permission: vi.fn(),
  available: true,
}));
vi.mock("@capacitor/core", () => ({
  Capacitor: { isPluginAvailable: () => native.available },
  registerPlugin: () => native,
}));
vi.mock("../native/platform", () => ({ isNativeAndroid: () => true }));
vi.mock("@capacitor/app", () => ({ App: { addListener: vi.fn(async () => ({ remove: vi.fn() })) } }));
vi.mock("../native/reminders", () => ({ refreshNativeNotificationPermission: native.permission }));
vi.mock("../../lib/observability", () => ({ reportError: vi.fn() }));

const saved = {
  count: 20,
  target: 100,
  laps: 0,
  selectedZikrId: AUTHENTIC_AZKAR_COLLECTION[0]!.id,
  dayKey: getProgressDayKey(new Date(), DEFAULT_APP_STATE.settings.progressDayStartHour),
};
const session = { ...saved, sessionId: "test-session", count: 24, initialCount: 20 };
function useHarness() {
  const [snapshot, setSnapshot] = useState({ ...structuredClone(DEFAULT_APP_STATE), masbahaState: saved });
  const restore = useCallback(
    (state: typeof saved) => setSnapshot((previous) => ({ ...previous, masbahaState: state })),
    [],
  );
  return { ...useNativeCounter(snapshot, restore, "custom_counter"), snapshot };
}
beforeEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  window.localStorage.clear();
  native.available = true;
  native.take.mockResolvedValue({});
  native.start.mockResolvedValue(undefined);
  native.acknowledge.mockResolvedValue(undefined);
  native.permission.mockResolvedValue("granted");
});

describe("native counter ownership and recovery", () => {
  it("retains a widget journal belonging to another account without altering current progress", async () => {
    native.take.mockResolvedValueOnce({ session: { ...session, ownerScope: "0".repeat(64) } });
    const { result } = renderHook(useHarness);
    await waitFor(() => expect(result.current.error).toBe(true));
    expect(result.current.snapshot.masbahaState.count).toBe(20);
    expect(native.acknowledge).not.toHaveBeenCalled();
  });
  it("persists a receipt before acknowledging and restores on cold launch", async () => {
    native.take.mockResolvedValueOnce({ session });
    native.acknowledge.mockImplementation(async () => {
      expect(loadAppState().masbahaState?.count).toBe(24);
      expect(loadAppState().masbahaState?.nativeSessionId).toBe("test-session");
    });
    const { result } = renderHook(useHarness);
    await waitFor(() => expect(result.current.busy).toBe(false));
    expect(result.current.snapshot.masbahaState.count).toBe(24);
    expect(native.acknowledge).toHaveBeenCalledWith({ sessionId: "test-session" });
  });
  it("retains the native journal when browser storage is denied", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    native.take.mockResolvedValueOnce({ session });
    const { result } = renderHook(useHarness);
    await waitFor(() => expect(result.current.error).toBe(true));
    expect(native.acknowledge).not.toHaveBeenCalled();
    expect(result.current.snapshot.masbahaState.count).toBe(20);
  });
  it("retries acknowledgment without applying the native result twice", async () => {
    native.take.mockResolvedValue({ session });
    native.acknowledge.mockRejectedValueOnce(new Error("interrupted"));
    const { result } = renderHook(useHarness);
    await waitFor(() => expect(result.current.error).toBe(true));
    await act(() => result.current.recover());
    expect(result.current.snapshot.masbahaState.count).toBe(24);
    expect(result.current.error).toBe(false);
  });
  it("starts only after saving current state and rejects permission denial", async () => {
    const { result } = renderHook(useHarness);
    await waitFor(() => expect(result.current.busy).toBe(false));
    native.permission.mockResolvedValueOnce("denied");
    await act(async () => {
      expect(await result.current.start(saved, "text")).toBe(false);
    });
    expect(native.start).not.toHaveBeenCalled();
    await act(() => result.current.recover());
    await act(async () => {
      expect(await result.current.start(saved, "text")).toBe(true);
    });
    expect(native.start).toHaveBeenCalledWith(expect.objectContaining({ count: 20, target: 100, text: "text" }));
    expect(loadAppState().masbahaState?.count).toBe(20);
    expect(result.current.active).toBe(true);
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await waitFor(() => expect(result.current.active).toBe(false));
  });
  it("rejects malformed handoffs and stays unavailable in an older APK", async () => {
    native.take.mockResolvedValueOnce({ session: { ...session, count: -1 } });
    const { result, unmount } = renderHook(useHarness);
    await waitFor(() => expect(result.current.error).toBe(true));
    expect(native.acknowledge).not.toHaveBeenCalled();
    unmount();
    native.available = false;
    const other = renderHook(useHarness);
    expect(other.result.current.available).toBe(false);
    expect(await other.result.current.start(saved, "text")).toBe(false);
  });
});
