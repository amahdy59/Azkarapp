import { normalizeAppState } from "./state";
import type { AppStateSnapshot } from "./types";

export const APP_BACKUP_FORMAT = "azkarapp-backup";
export const APP_BACKUP_VERSION = 1;

export interface AppBackupFile {
  format: typeof APP_BACKUP_FORMAT;
  version: typeof APP_BACKUP_VERSION;
  exportedAt: string;
  state: AppStateSnapshot;
}

export function createAppBackup(state: AppStateSnapshot, exportedAt = new Date()): AppBackupFile {
  return {
    format: APP_BACKUP_FORMAT,
    version: APP_BACKUP_VERSION,
    exportedAt: exportedAt.toISOString(),
    state: normalizeAppState(state),
  };
}

export function parseAppBackup(raw: string): AppStateSnapshot {
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("invalid-backup");
  }

  const record = parsed as Record<string, unknown>;
  let candidate: unknown = record;
  if ("format" in record) {
    if (record.format !== APP_BACKUP_FORMAT) throw new Error("invalid-backup");
    if (record.version !== APP_BACKUP_VERSION) {
      throw new Error("unsupported-backup");
    }
    candidate = record.state;
  }

  // Exports produced before the versioned envelope were the normalized state
  // object itself. Keep those files restorable rather than stranding readers.
  if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
    const state = candidate as Record<string, unknown>;
    const hasSettings = !!state.settings && typeof state.settings === "object" && !Array.isArray(state.settings);
    if (hasSettings || Array.isArray(state.sessions) || Array.isArray(state.savedZikrIds)) {
      return normalizeAppState(state);
    }
  }

  throw new Error("invalid-backup");
}
