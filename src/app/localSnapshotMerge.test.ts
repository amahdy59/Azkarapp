import { describe, expect, it } from "vitest";
import { reconcileLocalSnapshot } from "./localSnapshotMerge";

describe("changes between concurrent local snapshots", () => {
  it("preserves independent changes while applying explicit local removals", () => {
    const base = { theme: "light", saved: ["a", "b"], counts: { a: 3, b: 2 } };
    const local = { theme: "dark", saved: ["b", "c"], counts: { a: 0, b: 2 } };
    const stored = { theme: "light", saved: ["a", "b", "d"], counts: { a: 3, b: 4 } };
    expect(reconcileLocalSnapshot(base, local, stored)).toEqual({
      theme: "dark",
      saved: ["b", "d", "c"],
      counts: { a: 0, b: 4 },
    });
  });

  it("combines independently created records and preserves removals made in either tab", () => {
    const base = [{ dayKey: "2026-12-03", prayer: "fajr", mosque: true }];
    const local = [{ dayKey: "2026-12-03", prayer: "asr", mosque: true }];
    const stored = [...base, { dayKey: "2026-12-03", prayer: "asr", adhkar: true }];
    expect(reconcileLocalSnapshot(base, local, stored)).toEqual([
      { dayKey: "2026-12-03", prayer: "asr", mosque: true, adhkar: true },
    ]);
    expect(reconcileLocalSnapshot(base, base, [])).toEqual([]);
  });

  it("keeps distinct session, habit, completion and verse identities", () => {
    const base = { sessions: [], habits: [], completions: [], verses: [] };
    const local = {
      sessions: [{ id: "a" }],
      habits: [{ dayKey: "2026-12-03", habit: "active" }],
      completions: [{ dayKey: "2026-12-03", category: "morning" }],
      verses: [{ verseKey: "1:1", page: 1 }],
    };
    const stored = {
      sessions: [{ id: "b" }],
      habits: [{ dayKey: "2026-12-03", habit: "quran_wird" }],
      completions: [{ dayKey: "2026-12-03", category: "evening" }],
      verses: [{ verseKey: "1:2", page: 1 }],
    };
    const result = reconcileLocalSnapshot(base, local, stored);
    for (const records of Object.values(result)) expect(records).toHaveLength(2);
  });

  it("merges new nested histories without duplicating values or mutating inputs", () => {
    const local = { history: { today: [1, 2] } };
    const stored = { history: { today: [2, 3] } };
    expect(reconcileLocalSnapshot({ history: {} }, local, stored)).toEqual({ history: { today: [2, 3, 1] } });
    expect(local.history.today).toEqual([1, 2]);
    expect(stored.history.today).toEqual([2, 3]);
  });

  it("uses an explicit local choice for conflicting scalars and unsupported array shapes", () => {
    expect(reconcileLocalSnapshot(1, 2, 3)).toBe(2);
    expect(reconcileLocalSnapshot([{ text: "old" }], [{ text: "local" }], [{ text: "stored" }])).toEqual([
      { text: "local" },
    ]);
    expect(reconcileLocalSnapshot({ optional: 1 }, {}, { optional: 1, added: 2 })).toEqual({ added: 2 });
  });
});
