import { describe, it, expect } from "vitest";
import { URL } from "node:url";
import { syncContent, validateState, RESOURCE_FILTER, needsSync } from "./sync-engine.mjs";
const date = "2026-12-04T12:00:00.000Z";
const row = (id = 1, extra = {}) => ({ record_type: "mushaf_word", id, text: "old", ...extra });
const state = () => ({
  schema: 1,
  environment: "production",
  filter: RESOURCE_FILTER,
  token: "opaque-old",
  checkedAt: date,
  resources: { "mushafs:19": { sequence: 10, rows: [row()] } },
});
const mutation = (type, extra = {}) => ({ type, resource_group: "mushafs", resource_id: 19, sequence: 11, ...extra });
const response = (mutations = [], extra = {}) => ({
  sync: { mutations, sync_until_sequence: 20, has_more: false, next_sync_token: "opaque-new", ...extra },
});
describe("private ongoing Content Sync", () => {
  it("bootstraps the canonical filter and follows exact snapshot URLs before checkpointing", async () => {
    const calls = [];
    const { state: next } = await syncContent(
      async (path) => {
        calls.push(path);
        if (calls.length === 1)
          return response([
            mutation("RESOURCE_CREATE", { sequence: 9, snapshot_url: "/api/v4/resources/snapshots/mushafs/19" }),
            mutation("RESOURCE_CREATE", {
              resource_id: 4,
              sequence: 8,
              snapshot_url: "/api/v4/resources/snapshots/mushafs/4",
            }),
          ]);
        return {
          resource_group: "mushafs",
          resource_id: calls.length === 2 ? 19 : 4,
          schema_version: 1,
          sync_sequence: 25,
          records: [row()],
        };
      },
      null,
      date,
    );
    expect(new URL(calls[0], "https://unit.example").searchParams.get("resources")).toBe(RESOURCE_FILTER);
    expect(next.resources["mushafs:19"].sequence).toBe(25);
    expect(next.token).toBe("opaque-new");
  });
  it("replaces rows completely and applies deletes and creates in sequence", async () => {
    const old = state();
    const { state: next } = await syncContent(
      async () =>
        response([
          mutation("ROW_UPDATE", { record_type: "mushaf_word", record_key: "1", data: row(1, { changed: true }) }),
          mutation("ROW_CREATE", { sequence: 12, record_type: "mushaf_word", record_key: "2", data: row(2) }),
          mutation("ROW_DELETE", { sequence: 13, record_type: "mushaf_word", record_key: "1", data: null }),
        ]),
      old,
      date,
    );
    expect(next.resources["mushafs:19"].rows).toEqual([row(2)]);
    expect(old).toEqual(state());
  });
  it("ignores replayed changes already covered by a newer current snapshot", async () => {
    const old = state();
    old.resources["mushafs:19"].sequence = 30;
    const { state: next } = await syncContent(async () => response([mutation("ROW_DELETE")]), old, date);
    expect(next.resources["mushafs:19"].rows).toEqual([row()]);
  });
  it("fetches invalidations, removes withdrawn resources and never recreates them on a freshness event", async () => {
    const { state: next } = await syncContent(
      async (path) =>
        path.includes("snapshots")
          ? { resource_group: "mushafs", resource_id: 19, schema_version: 1, sync_sequence: 20, records: [row(3)] }
          : response([mutation("RESOURCE_INVALIDATE", { snapshot_url: "/api/v4/resources/snapshots/mushafs/19" })]),
      state(),
      date,
    );
    expect(next.resources["mushafs:19"].rows).toEqual([row(3)]);
    const removed = await syncContent(
      async () =>
        response([mutation("RESOURCE_DELETE", { sequence: 21 }), mutation("RESOURCE_UPDATE", { sequence: 22 })], {
          sync_until_sequence: 22,
        }),
      next,
      date,
    );
    expect(removed.state.resources).toEqual({});
  });
  it("follows opaque pagination unchanged and stores only the final token", async () => {
    const paths = [];
    const { state: next } = await syncContent(
      async (path) => {
        paths.push(path);
        return paths.length === 1
          ? response([], {
              has_more: true,
              next_page_url: "/api/v4/resources/sync?cursor=opaque%2Bvalue&per_page=100",
              next_sync_token: "ignore-intermediate",
            })
          : response();
      },
      state(),
      date,
    );
    expect(paths[1]).toBe("/api/v4/resources/sync?cursor=opaque%2Bvalue&per_page=100");
    expect(next.token).toBe("opaque-new");
  });
  it("keeps old state/checkpoint intact when a later page or snapshot fails", async () => {
    const old = state();
    let calls = 0;
    await expect(
      syncContent(
        async () => {
          if (++calls === 2) throw Error("QF_HTTP_503");
          return response([mutation("RESOURCE_DELETE")], {
            has_more: true,
            next_page_url: "/api/v4/resources/sync?cursor=last",
          });
        },
        old,
        date,
      ),
    ).rejects.toThrow("QF_HTTP_503");
    expect(old).toEqual(state());
  });
  it("rejects a changed sequence bound across pages instead of advancing a mixed checkpoint", async () => {
    let calls = 0;
    await expect(
      syncContent(
        async () =>
          ++calls === 1
            ? response([], { has_more: true, next_page_url: "/api/v4/resources/sync?cursor=next" })
            : response([], { sync_until_sequence: 21 }),
        state(),
        date,
      ),
    ).rejects.toThrow("QF_SYNC_BOUND_CHANGED");
  });
  it.each([
    [mutation("ROW_UPDATE", { record_type: "mushaf_word", record_key: "1", data: row(2) })],
    [mutation("RESOURCE_CREATE", { snapshot_url: "https://attacker.example/snapshot" })],
    [mutation("SOMETHING_NEW")],
    [mutation("RESOURCE_DELETE", { resource_id: 999 })],
    [mutation("RESOURCE_DELETE", { sequence: 12 }), mutation("RESOURCE_DELETE", { sequence: 11 })],
  ])("rejects unsupported or malformed mutations without checkpointing %j", async (...changes) => {
    const old = state();
    await expect(syncContent(async () => response(changes), old, date)).rejects.toThrow(/^QF_/);
    expect(old).toEqual(state());
  });
  it("rejects foreign cursors, repeated pages, missing final tokens and mixed environments", async () => {
    for (const next_page_url of ["https://attacker.example/sync", "/api/v4/other?cursor=a"])
      await expect(
        syncContent(async () => response([], { has_more: true, next_page_url }), state(), date),
      ).rejects.toThrow("QF_CURSOR_INVALID");
    await expect(syncContent(async () => response([], { next_sync_token: null }), state(), date)).rejects.toThrow(
      "QF_TOKEN_MISSING",
    );
    expect(() => validateState({ ...state(), environment: "prelive" })).toThrow();
  });
  it("checks at six days, immediately after clock reversal, and keeps offline copies without fake freshness", () => {
    const at = Date.parse(date);
    expect(needsSync(date, at + 5 * 86400000)).toBe(false);
    expect(needsSync(date, at + 6 * 86400000)).toBe(true);
    expect(needsSync(date, at - 1)).toBe(true);
    expect(needsSync("invalid", at)).toBe(true);
  });
});

it("uses envelope row types for complete incremental payloads and preserves prior state", async () => {
  const previous = state();
  const data = { id: 1, text: "replacement" };
  const { state: next } = await syncContent(
    async () => response([mutation("ROW_UPDATE", { record_type: "mushaf_word", record_key: "1", data })]),
    previous,
    date,
  );
  expect(next.resources["mushafs:19"].rows).toEqual([{ ...data, record_type: "mushaf_word" }]);
  expect(data).not.toHaveProperty("record_type");
  expect(previous.resources["mushafs:19"].rows).toEqual([row()]);
});
it("rejects conflicting envelope identity and payload types before checkpointing", async () => {
  for (const data of [{ id: 1, record_type: "verse" }, { id: 2 }, { text: "missing id" }]) {
    const previous = state();
    await expect(
      syncContent(
        async () => response([mutation("ROW_UPDATE", { record_type: "mushaf_word", record_key: "1", data })]),
        previous,
        date,
      ),
    ).rejects.toThrow(/QF_ROW_/);
    expect(previous.token).toBe("opaque-old");
    expect(previous.resources["mushafs:19"].rows).toEqual([row()]);
  }
});
