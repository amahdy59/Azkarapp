import { describe, expect, it } from "vitest";
import { DEFAULT_APP_STATE } from "./state";
import { APP_BACKUP_FORMAT, createAppBackup, parseAppBackup } from "./appBackup";

describe("app backup files", () => {
  it("removes obsolete phone data from imported and re-exported backups", () => {
    const legacy = {
      ...DEFAULT_APP_STATE,
      profile: { ...DEFAULT_APP_STATE.profile, phone: "+201000000000", lastPhoneNumber: "+201000000001" },
      savedZikrIds: ["m-hm-75a"],
    };
    for (const raw of [legacy, { format: APP_BACKUP_FORMAT, version: 1, state: legacy }]) {
      const restored = parseAppBackup(JSON.stringify(raw));
      expect(restored.savedZikrIds).toEqual(legacy.savedZikrIds);
      expect(restored.profile).not.toHaveProperty("phone");
      expect(restored.profile).not.toHaveProperty("lastPhoneNumber");
      expect(JSON.stringify(createAppBackup(restored))).not.toContain("+2010000000");
    }
  });

  it("round-trips a versioned backup through normalization", () => {
    const state = {
      ...DEFAULT_APP_STATE,
      savedZikrIds: ["m-hm-75a"],
      sessions: [
        {
          id: "session-1",
          category: "morning" as const,
          completedAt: "2026-09-24T01:00:00.000Z",
          completedCount: 1,
          totalCount: 1,
          durationSeconds: 30,
          isComplete: true,
        },
      ],
    };
    const backup = createAppBackup(state, new Date("2026-09-24T02:00:00.000Z"));

    expect(backup.format).toBe(APP_BACKUP_FORMAT);
    expect(parseAppBackup(JSON.stringify(backup))).toMatchObject({
      savedZikrIds: ["m-hm-75a"],
      sessions: [{ id: "session-1" }],
    });
  });

  it("accepts legacy raw-state exports", () => {
    expect(parseAppBackup(JSON.stringify({ ...DEFAULT_APP_STATE, savedZikrIds: ["m-hm-75"] }))).toMatchObject({
      savedZikrIds: ["m-hm-75"],
    });
  });

  it("rejects unrelated JSON and unknown backup versions", () => {
    expect(() => parseAppBackup(JSON.stringify({ hello: "world" }))).toThrow("invalid-backup");
    expect(() =>
      parseAppBackup(JSON.stringify({ format: APP_BACKUP_FORMAT, version: 99, state: DEFAULT_APP_STATE })),
    ).toThrow("unsupported-backup");
  });

  it.each([{}, [], null, { settings: "en" }, { sessions: {} }, { savedZikrIds: false }])(
    "rejects an unrecognizable state before it can be normalized to defaults",
    (state) => {
      expect(() => parseAppBackup(JSON.stringify({ format: APP_BACKUP_FORMAT, version: 1, state }))).toThrow(
        "invalid-backup",
      );
    },
  );

  it("rejects a foreign envelope even if it has a settings field", () => {
    expect(() => parseAppBackup(JSON.stringify({ format: "another-app", settings: {} }))).toThrow("invalid-backup");
  });
});
