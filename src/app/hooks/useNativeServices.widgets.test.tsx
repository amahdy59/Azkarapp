import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_APP_STATE } from "../state";
import { setImmediate as realSetImmediate } from "node:timers";

const mocks = vi.hoisted(() => ({
  native: true,
  capabilities: vi.fn(),
  publish: vi.fn(),
  publishV2: vi.fn(),
  addListener: vi.fn(),
  consumeRoute: vi.fn(),
  build: vi.fn(),
  error: vi.fn(),
}));
vi.mock("@capacitor/core", () => ({ registerPlugin: () => mocks }));
vi.mock("../native/platform", () => ({ isNativeAndroid: () => mocks.native }));
vi.mock("../native/reminders", () => ({ replaceNativeReminders: vi.fn(async () => undefined) }));
vi.mock("../native/reminderPlan", async () => ({
  ...(await vi.importActual("../content/locationTime")),
  buildNativeReminderPlan: () => [],
}));
vi.mock("../native/widgetPlan", () => ({ buildWidgetPlan: mocks.build }));
vi.mock("../../lib/observability", () => ({ reportError: mocks.error }));

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.useFakeTimers();
  mocks.native = true;
  mocks.capabilities.mockResolvedValue({ version: 2 });
  mocks.addListener.mockResolvedValue({ remove: vi.fn() });
  mocks.consumeRoute.mockResolvedValue({});
  mocks.build.mockResolvedValue({ version: 2 });
  mocks.publish.mockResolvedValue(undefined);
  mocks.publishV2.mockResolvedValue(undefined);
});
afterEach(() => vi.useRealTimers());

async function flush() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(300);
    await new Promise<void>((resolve) => realSetImmediate(resolve));
  });
}

it("uses the existing v1 bridge when an older installed host has no capabilities method", async () => {
  mocks.capabilities.mockRejectedValue(new Error("not implemented"));
  const { useNativeServices } = await import("./useNativeServices");
  const hook = renderHook(() => useNativeServices(structuredClone(DEFAULT_APP_STATE)));
  await flush();
  expect(mocks.error.mock.calls).toEqual([]);
  expect(mocks.publish).toHaveBeenCalledOnce();
  expect(mocks.publish.mock.calls[0]![0].snapshot.version).toBe(1);
  expect(mocks.publishV2).not.toHaveBeenCalled();
  expect(mocks.build).not.toHaveBeenCalled();
  hook.unmount();
});

it("publishes only the v2 display plan on a capable host", async () => {
  const { useNativeServices } = await import("./useNativeServices");
  const hook = renderHook(() => useNativeServices(structuredClone(DEFAULT_APP_STATE)));
  await flush();
  expect(mocks.publishV2).toHaveBeenCalledWith({ snapshot: { version: 2 } });
  expect(mocks.publish).not.toHaveBeenCalled();
  hook.unmount();
});

it("cancels old projection work when a completion changes and on unmount", async () => {
  let finish: ((plan: unknown) => void) | undefined;
  mocks.build.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const { useNativeServices } = await import("./useNativeServices");
  const original = structuredClone(DEFAULT_APP_STATE);
  const hook = renderHook(({ state }) => useNativeServices(state), { initialProps: { state: original } });
  await flush();
  const oldSignal = mocks.build.mock.calls[0]![2] as AbortSignal;
  hook.rerender({
    state: { ...original, dailyCompletions: [{ category: "morning", dayKey: "2026-11-30", timeZone: "UTC" }] },
  });
  expect(oldSignal.aborted).toBe(true);
  await act(async () => finish!({ version: "obsolete" }));
  await flush();
  expect(mocks.publishV2).toHaveBeenCalledTimes(1);
  expect(mocks.publishV2).toHaveBeenCalledWith({ snapshot: { version: 2 } });
  const latestSignal = mocks.build.mock.calls[1]![2] as AbortSignal;
  hook.unmount();
  expect(latestSignal.aborted).toBe(true);
});

it("does not acquire native widget capabilities or prepare projections in the browser", async () => {
  mocks.native = false;
  const { useNativeServices } = await import("./useNativeServices");
  const hook = renderHook(() => useNativeServices(structuredClone(DEFAULT_APP_STATE)));
  await flush();
  expect(mocks.capabilities).not.toHaveBeenCalled();
  expect(mocks.build).not.toHaveBeenCalled();
  expect(mocks.publish).not.toHaveBeenCalled();
  hook.unmount();
});
