import { describe, expect, it } from "vitest";
import { emptyOccasions, finishOccasion, mergeOccasions, normalizeOccasions, undoOccasion } from "./occasions";
import { clearPrivateAppData, DEFAULT_APP_STATE, mergeAppStates, normalizeAppState } from "./state";
import { createAppBackup, parseAppBackup } from "./appBackup";
import { reconcileLocalSnapshot } from "./localSnapshotMerge";
import { COMPREHENSIVE_DUAS } from "./content/comprehensiveDuas";
import duaIds from "./content/occasionDuaIds.json";
import { buildRemoteSyncSnapshot } from "../lib/remoteSyncSnapshot";
import { buildRemoteSettingsJson } from "../lib/auth";

const round = (id = "device-a-1") => ({
  id,
  category: "home" as const,
  selected: ["home-hm-15"],
  counts: { "home-hm-15": 1 },
});
const targets = { "home-hm-15": 1 };
const started = (id?: string) => ({ ...emptyOccasions(), active: { home: round(id) } });
const finished = (id?: string) => finishOccasion(started(id), "home", targets, new Date(2026, 11, 13, 23, 59));

describe("explicit repeated occasions", () => {
  it("sends immutable events through both sync adapters while keeping active counts on the device", () => {
    const occasions = { ...finished(), active: started("partial").active };
    const state = { ...DEFAULT_APP_STATE, occasions };
    for (const snapshot of [buildRemoteSyncSnapshot(state), buildRemoteSettingsJson(state)]) {
      expect(snapshot.occasions?.events).toEqual(occasions.events);
      expect(snapshot.occasions?.active).toEqual({});
    }
    expect(state.occasions.active.home?.id).toBe("partial");
    expect(
      mergeAppStates(state, { settings: { ...state.settings, categoryImages: true, homeWirdImages: true } }).settings
        .categoryImages,
    ).toBe(true);
  });
  it("rejects prototype property event IDs", () => {
    const input = JSON.parse(
      '{"events":{"__proto__":{"id":"__proto__","category":"home","selected":["home-hm-15"],"counts":{},"completedAt":"2026-12-13T12:00:00Z","dayKey":"2026-12-13","timeZone":"UTC"}}}',
    );
    expect(normalizeOccasions(input).events).toEqual({});
  });
  it("records three occasions and resumes a fourth without daily deduplication", () => {
    let state = emptyOccasions();
    for (let i = 0; i < 3; i++)
      state = finishOccasion({ ...state, active: { home: round(`round-${i}`) } }, "home", targets);
    state.active.home = { ...round("fourth"), counts: { "home-hm-15": 0 } };
    const restored = parseAppBackup(JSON.stringify(createAppBackup({ ...DEFAULT_APP_STATE, occasions: state })));
    expect(Object.keys(restored.occasions!.events)).toHaveLength(3);
    expect(restored.occasions!.active.home?.counts["home-hm-15"]).toBe(0);
  });
  it("requires all explicitly selected counts and rejects repeated completion", () => {
    const partial = { ...started(), active: { home: { ...round(), counts: {} } } };
    expect(finishOccasion(partial, "home", targets)).toBe(partial);
    const complete = finished();
    expect(finishOccasion(complete, "home", targets)).toBe(complete);
    expect(complete.active.home).toBeUndefined();
    expect(normalizeOccasions({ ...complete, active: started().active }).active.home).toBeUndefined();
  });
  it("keeps independent offline device events and converges under replay and reversed merge", () => {
    const a = finished("phone"),
      b = finished("tablet");
    expect(mergeOccasions(a, b).events).toEqual(mergeOccasions(b, a).events);
    expect(Object.keys(mergeOccasions(mergeOccasions(a, b), a).events)).toHaveLength(2);
  });
  it("keeps an undo tombstone across stale sync, backup and local tab reconciliation", () => {
    const old = finished(),
      undone = undoOccasion(old, "device-a-1");
    expect(mergeOccasions(old, undone).events["device-a-1"].undone).toBe(true);
    expect(mergeOccasions(undone, old).events["device-a-1"].undone).toBe(true);
    const merged = mergeAppStates({ ...DEFAULT_APP_STATE, occasions: undone }, { occasions: old });
    expect(merged.occasions!.events["device-a-1"].undone).toBe(true);
    expect(parseAppBackup(JSON.stringify(createAppBackup(merged))).occasions).toEqual(merged.occasions);
    const concurrent = reconcileLocalSnapshot(emptyOccasions(), finished("phone"), finished("tablet"));
    expect(Object.keys(concurrent.events)).toHaveLength(2);
  });
  it("never overwrites later partial progress on undo or remote merge", () => {
    const state = { ...finished(), active: started("later").active };
    expect(undoOccasion(state, "device-a-1").active).toBe(state.active);
    expect(mergeOccasions(state, started("other-device")).active.home?.id).toBe("later");
  });
  it("attributes completion to the finish date and leaves a cross-midnight round resumable", () => {
    const current = normalizeAppState({ ...DEFAULT_APP_STATE, lastActiveDayKey: "2026-12-12", occasions: started() });
    expect(current.occasions?.active.home).toEqual(round());
    expect(
      finishOccasion(current.occasions!, "home", targets, new Date(2026, 11, 14, 0, 1)).events["device-a-1"].dayKey,
    ).toBe("2026-12-14");
  });
  it("preserves historical once-daily evidence without inventing an occasion count", () => {
    expect(
      normalizeAppState({
        ...DEFAULT_APP_STATE,
        dailyCompletions: [{ category: "home", dayKey: "2026-12-12", timeZone: "UTC" }],
      }).occasions,
    ).toEqual(emptyOccasions());
  });
  it("clears private occasion records on erasure", () => {
    expect(clearPrivateAppData({ ...DEFAULT_APP_STATE, occasions: finished() }).occasions).toEqual(emptyOccasions());
  });
  it("rejects foreign scope, invalid timestamps and mismatched event identities", () => {
    const bad = { ...finished(), active: { home: { ...round(), selected: ["msq-hm-20"] } } };
    expect(normalizeOccasions(bad).active).toEqual({});
    const event = Object.values(finished().events)[0];
    expect(normalizeOccasions({ events: { other: event } }).events).toEqual({});
    expect(normalizeOccasions({ events: { [event.id]: { ...event, completedAt: "invalid" } } }).events).toEqual({});
  });
  it("keeps the lightweight dua scope index exactly matched to the reviewed catalogue", () => {
    expect(duaIds).toEqual(COMPREHENSIVE_DUAS.filter((item) => !item.isCollectionIntroduction).map((item) => item.id));
  });
});
