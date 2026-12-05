import { renderHook, waitFor, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { useTajweedMaintenance } from "./useTajweedMaintenance";
const maintain = vi.hoisted(() => vi.fn(async (_signal: AbortSignal) => {}));
vi.mock("../content/tajweedPages", () => ({ maintainSavedTajweedPages: maintain }));
describe("optional saved-page refresh ownership", () => {
  beforeEach(() => {
    maintain.mockClear();
    vi.stubGlobal("indexedDB", { databases: vi.fn(async () => []) });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  it("does not create optional storage or load optional content on a first app visit", async () => {
    const { unmount } = renderHook(() => useTajweedMaintenance());
    await waitFor(() => expect(indexedDB.databases).toHaveBeenCalledOnce());
    expect(maintain).not.toHaveBeenCalled();
    unmount();
  });
  it("refreshes a pre-existing optional copy and aborts pending work on unmount", async () => {
    vi.stubGlobal("indexedDB", { databases: vi.fn(async () => [{ name: "azkar-tajweed-pages-v1" }]) });
    const { unmount } = renderHook(() => useTajweedMaintenance());
    await waitFor(() => expect(maintain).toHaveBeenCalledOnce());
    const signal = maintain.mock.calls[0]![0];
    expect(signal.aborted).toBe(false);
    unmount();
    expect(signal.aborted).toBe(true);
  });
  it("rechecks a saved copy promptly when connectivity returns", async () => {
    vi.stubGlobal("indexedDB", { databases: vi.fn(async () => [{ name: "azkar-tajweed-pages-v1" }]) });
    const { unmount } = renderHook(() => useTajweedMaintenance());
    await waitFor(() => expect(maintain).toHaveBeenCalledOnce());
    await act(async () => {
      window.dispatchEvent(new Event("online"));
    });
    await waitFor(() => expect(maintain).toHaveBeenCalledTimes(2));
    unmount();
  });
  it("tolerates denied storage and unsupported inventory without claiming a successful refresh", async () => {
    vi.stubGlobal("indexedDB", {
      databases: vi.fn(async () => {
        throw Error("Denied");
      }),
    });
    const { unmount } = renderHook(() => useTajweedMaintenance());
    await waitFor(() => expect(indexedDB.databases).toHaveBeenCalled());
    expect(maintain).not.toHaveBeenCalled();
    unmount();
  });
});
