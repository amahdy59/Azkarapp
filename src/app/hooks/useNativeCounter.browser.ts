import type { AppStateSnapshot } from "../types";

/** Browser bundles expose no native counter entry point or plugin payload. */
export function useNativeCounter(
  _snapshot: AppStateSnapshot,
  _restore: (state: NonNullable<AppStateSnapshot["masbahaState"]>) => void,
  _view: string,
) {
  return {
    available: false,
    active: false,
    busy: false,
    error: false,
    start: async (_state: NonNullable<AppStateSnapshot["masbahaState"]>, _text: string) => false,
    recover: async () => {},
  };
}
