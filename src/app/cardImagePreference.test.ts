import { describe, expect, it } from "vitest";
import { cardImagePreference } from "./cardImagePreference";
import { DEFAULT_APP_STATE, mergeAppStates, normalizeAppState } from "./state";
import { createAppBackup, parseAppBackup } from "./appBackup";

describe("unified optional card images", () => {
  it.each([
    [{}, false],
    [{ categoryImages: true }, true],
    [{ homeWirdImages: true }, true],
    [{ categoryImages: true, homeWirdImages: true }, true],
    [{ categoryImages: true, homeWirdImages: false }, false],
    [{ categoryImages: false, homeWirdImages: true }, false],
    [{ categoryImages: false, homeWirdImages: false }, false],
  ] as const)("preserves legacy opt-outs for %j", (settings, expected) => {
    expect(cardImagePreference(settings)).toBe(expected);
    const normalized = normalizeAppState({ settings });
    expect(normalized.settings.categoryImages).toBe(expected);
    expect(normalized.settings.homeWirdImages).toBe(expected);
  });

  it("preserves the combined choice through backup and unrelated remote changes", () => {
    const state = normalizeAppState({ ...DEFAULT_APP_STATE, settings: { categoryImages: true, homeWirdImages: true } });
    const restored = parseAppBackup(JSON.stringify(createAppBackup(state)));
    expect(restored.settings.categoryImages).toBe(true);
    expect(restored.settings.homeWirdImages).toBe(true);
    const merged = mergeAppStates(state, { settings: { language: "ar" } });
    expect(merged.settings.categoryImages).toBe(true);
    expect(merged.settings.homeWirdImages).toBe(true);
  });

  it("applies a legacy remote opt-out to both surfaces without changing saved progress", () => {
    const state = normalizeAppState({
      settings: { categoryImages: true, homeWirdImages: true },
      savedZikrIds: ["m-hm-77m"],
    });
    const merged = mergeAppStates(state, { settings: { homeWirdImages: false } });
    expect(merged.settings.categoryImages).toBe(false);
    expect(merged.settings.homeWirdImages).toBe(false);
    expect(merged.savedZikrIds).toEqual(state.savedZikrIds);
  });
});
