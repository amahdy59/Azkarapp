// Server-only Content Sync state. No source rows or opaque tokens belong in public/ or git.
/* global structuredClone */
import { URL, URLSearchParams } from "node:url";
import { RESOURCES, snapshotPath, validateSnapshot } from "./verify-content-sync.mjs";
export const RESOURCE_FILTER = "mushafs:4,19;quran_core:1";
const identities = new Set(RESOURCES.map(([group, id]) => `${group}:${id}`));
const rowKey = (r) => {
  if (typeof r?.record_type !== "string" || !/^[a-z_]+$/.test(r.record_type) || !Number.isSafeInteger(r.id) || r.id < 1)
    throw Error("QF_ROW_INVALID");
  return `${r.record_type}:${r.id}`;
};
function query(token) {
  const q = new URLSearchParams({ resources: RESOURCE_FILTER, per_page: "100" });
  q.set(token ? "sync_token" : "bootstrap", token || "true");
  return `/api/v4/resources/sync?${q}`;
}
function nextPath(value) {
  if (typeof value !== "string" || !value.startsWith("/api/v4/resources/sync?")) throw Error("QF_CURSOR_INVALID");
  const url = new URL(value, "https://apis.quran.foundation");
  if (url.hash || url.origin !== "https://apis.quran.foundation" || url.pathname !== "/api/v4/resources/sync")
    throw Error("QF_CURSOR_INVALID");
  return value;
}
export function validateState(value) {
  if (
    !value ||
    value.schema !== 1 ||
    value.environment !== "production" ||
    value.filter !== RESOURCE_FILTER ||
    typeof value.token !== "string" ||
    !value.token ||
    !value.resources ||
    !Number.isFinite(Date.parse(value.checkedAt))
  )
    throw Error("QF_STATE_INVALID");
  for (const [key, resource] of Object.entries(value.resources)) {
    if (
      !identities.has(key) ||
      !Number.isSafeInteger(resource.sequence) ||
      resource.sequence < 0 ||
      !Array.isArray(resource.rows)
    )
      throw Error("QF_STATE_INVALID");
    const seen = new Set();
    for (const r of resource.rows) {
      const key = rowKey(r);
      if (seen.has(key)) throw Error("QF_DUPLICATE_ROW");
      seen.add(key);
    }
  }
  return value;
}
/** Work on a private draft, then let the storage owner atomically persist the returned state. */
export async function syncContent(read, previous, now = new Date().toISOString()) {
  if (previous) validateState(previous);
  const draft = previous
    ? structuredClone(previous)
    : {
        schema: 1,
        environment: "production",
        filter: RESOURCE_FILTER,
        resources: {},
      };
  let path = query(previous?.token),
    pages = 0,
    changes = 0,
    lastSequence = -1;
  let until;
  const visited = new Set();
  while (path) {
    if (++pages > 1000 || visited.has(path)) throw Error("QF_CURSOR_LOOP");
    visited.add(path);
    const result = await read(path, 8_000_000);
    const sync = result.sync;
    if (
      !sync ||
      !Array.isArray(sync.mutations) ||
      typeof sync.has_more !== "boolean" ||
      !Number.isSafeInteger(sync.sync_until_sequence) ||
      sync.sync_until_sequence < 0
    )
      throw Error("QF_SYNC_INVALID");
    if (until !== undefined && until !== sync.sync_until_sequence) throw Error("QF_SYNC_BOUND_CHANGED");
    until = sync.sync_until_sequence;
    for (const mutation of sync.mutations) {
      const { resource_group: group, resource_id: id, type, sequence } = mutation;
      const key = `${group}:${id}`;
      if (
        !identities.has(key) ||
        !Number.isSafeInteger(sequence) ||
        sequence < 0 ||
        (previous && sequence < lastSequence) ||
        sequence > sync.sync_until_sequence
      )
        throw Error("QF_MUTATION_INVALID");
      lastSequence = sequence;
      changes++;
      if (type === "RESOURCE_CREATE" || type === "RESOURCE_INVALIDATE") {
        if (mutation.snapshot_url !== snapshotPath(group, id)) throw Error("QF_SNAPSHOT_PATH_INVALID");
        const snapshot = validateSnapshot(await read(mutation.snapshot_url), group, id);
        const seen = new Set();
        for (const row of snapshot.records) {
          const key = rowKey(row);
          if (seen.has(key)) throw Error("QF_DUPLICATE_ROW");
          seen.add(key);
        }
        draft.resources[key] = { sequence: snapshot.sync_sequence, rows: snapshot.records };
      } else if (type === "RESOURCE_DELETE") {
        delete draft.resources[key];
      } else if (type === "RESOURCE_UPDATE") {
        // Freshness only. Missing/withdrawn resources are never silently recreated.
      } else if (["ROW_CREATE", "ROW_UPDATE", "ROW_DELETE"].includes(type)) {
        if (!draft.resources[key]) throw Error("QF_RESOURCE_MISSING");
        // A current snapshot can already include events newer than this sync run.
        if (sequence <= draft.resources[key].sequence) continue;
        if (
          typeof mutation.record_type !== "string" ||
          !/^[a-z_]+$/.test(mutation.record_type) ||
          typeof mutation.record_key !== "string" ||
          !/^[1-9]\d*$/.test(mutation.record_key)
        )
          throw Error("QF_ROW_INVALID");
        const identity = `${mutation.record_type}:${mutation.record_key}`;
        const rows = draft.resources[key].rows;
        const index = rows.findIndex((r) => rowKey(r) === identity);
        if (type === "ROW_DELETE") {
          if (index >= 0) rows.splice(index, 1);
        } else {
          // Incremental payloads carry their type on the mutation envelope.
          const data = { ...mutation.data, record_type: mutation.data?.record_type ?? mutation.record_type };
          if (rowKey(data) !== identity) throw Error("QF_ROW_IDENTITY_MISMATCH");
          if (index >= 0) rows[index] = data;
          else rows.push(data);
        }
      } else throw Error("QF_MUTATION_UNSUPPORTED");
    }
    if (sync.has_more) path = nextPath(sync.next_page_url);
    else {
      if (typeof sync.next_sync_token !== "string" || !sync.next_sync_token) throw Error("QF_TOKEN_MISSING");
      draft.token = sync.next_sync_token;
      draft.checkedAt = now;
      for (const r of Object.values(draft.resources)) r.sequence = Math.max(r.sequence, sync.sync_until_sequence);
      path = null;
    }
  }
  validateState(draft);
  return { state: draft, summary: { pages, changes, checkedAt: now, resources: Object.keys(draft.resources) } };
}
export function needsSync(checkedAt, now = Date.now()) {
  const checked = Date.parse(checkedAt);
  // Six days leaves a full day for recovery before the seven-day requirement.
  return !Number.isFinite(checked) || now < checked || now - checked >= 6 * 86400000;
}
