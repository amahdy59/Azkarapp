import { act, renderHook } from "@testing-library/react";
import { useCallback, useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { APP_STATE_STORAGE_KEY, loadAppState, normalizeAppState, saveAppState } from "../state";
import type { AppStateSnapshot } from "../types";
import { useAppStatePersistence } from "./useAppStatePersistence";

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

it("adopts another tab's progress once, without a persistence/render loop", () => {
  const initial = normalizeAppState({});
  saveAppState(initial);
  const reconciled = vi.fn();
  const onResult = vi.fn();
  const { result } = renderHook(() => {
    const [snapshot, setSnapshot] = useState(initial);
    const accept = useCallback((incoming: AppStateSnapshot) => {
      reconciled(incoming);
      // App's composed snapshot omits the storage-owned day stamp.
      setSnapshot({ ...incoming, lastActiveDayKey: undefined });
    }, []);
    useAppStatePersistence(snapshot, onResult, undefined, accept);
    return snapshot;
  });
  act(() => vi.advanceTimersByTime(400));
  const incoming = { ...initial, completed: { ...initial.completed, morning: ["m-hm-77m"] } };
  saveAppState(incoming);
  act(() =>
    window.dispatchEvent(new StorageEvent("storage", { key: APP_STATE_STORAGE_KEY, storageArea: localStorage })),
  );
  act(() => vi.advanceTimersByTime(800));
  expect(result.current.completed.morning).toEqual(["m-hm-77m"]);
  expect(loadAppState().completed.morning).toEqual(["m-hm-77m"]);
  expect(reconciled).toHaveBeenCalledOnce();
});
