/** Apply this tab's edits to the latest device snapshot. Unlike remote union
 * merging, a known local removal/reset must remain a removal/reset. */
export function reconcileLocalSnapshot<T>(base: T, local: T, stored: T): T {
  return reconcile(base, local, stored) as T;
}

const equal = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);
const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

function identity(value: unknown): string | undefined {
  if (!record(value)) return undefined;
  if (typeof value.verseKey === "string") return value.verseKey;
  if (typeof value.dayKey === "string") {
    const kind = value.prayer ?? value.category ?? value.habit ?? value.id;
    if (typeof value.habit === "string" && value.habit.startsWith("mosque_")) return `${value.dayKey}:mosque`;
    if (typeof kind === "string")
      return `${value.dayKey}:${kind}${typeof value.subCategory === "string" ? `:${value.subCategory}` : ""}`;
  }
  return typeof value.id === "string" ? value.id : undefined;
}

function reconcile(base: unknown, local: unknown, stored: unknown): unknown {
  if (equal(local, base)) return stored;
  if (equal(stored, base) || equal(local, stored)) return local;
  if ((record(base) || base === undefined) && record(local) && record(stored)) {
    const before = base;
    return Object.fromEntries(
      [...new Set([...Object.keys(stored), ...Object.keys(local)])]
        .map((key) => [
          key,
          // Shortcut order is part of this explicit preference edit, unlike a bookmark set.
          key === "mushafQuickShortcuts" && !equal(before?.[key], local[key])
            ? local[key]
            : reconcile(before?.[key], local[key], stored[key]),
        ])
        .filter(([, value]) => value !== undefined),
    );
  }
  if (base === undefined && Array.isArray(local) && Array.isArray(stored)) base = [];
  if (Array.isArray(base) && Array.isArray(local) && Array.isArray(stored)) {
    const entries = [...base, ...local, ...stored];
    if (entries.every((value) => typeof value === "string" || typeof value === "number")) {
      const removed = new Set(base.filter((value) => !local.includes(value)));
      const added = local.filter((value) => !base.includes(value));
      return [...new Set([...stored.filter((value) => !removed.has(value)), ...added])];
    }
    if (entries.every((value) => identity(value) !== undefined)) {
      const index = (values: unknown[]) => new Map(values.map((value) => [identity(value)!, value]));
      const before = index(base),
        edits = index(local),
        current = index(stored);
      return [...new Set([...current.keys(), ...edits.keys()])]
        .map((key) => reconcile(before.get(key), edits.get(key), current.get(key)))
        .filter((value) => value !== undefined);
    }
  }
  // Concurrent edits to the same scalar follow this tab's explicit action.
  return local;
}
