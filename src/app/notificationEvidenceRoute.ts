import type evidence from "./content/notificationEvidence.json";

export type NotificationEvidenceId = keyof typeof evidence;

/** Small route metadata. Full reviewed quotations remain in the deferred source UI. */
export const NOTIFICATION_EVIDENCE_DESTINATIONS = {
  P1: ["#/prayer/fajr"],
  P2: ["#/prayer/dhuhr"],
  P2b: ["#/prayer/dhuhr"],
  P3: ["#/prayer/fajr", "#/prayer/asr"],
  P4: ["#/prayer/maghrib"],
  P5: ["#/prayer/isha"],
  P5b: ["#/prayer/isha"],
  R01: ["#/prayer/fajr", "#/prayer/asr"],
  Z1: ["#/azkar/morning"],
  Z2: ["#/azkar/morning", "#/azkar/evening"],
  Z3: ["#/azkar/before-sleep"],
  R03: ["#/azkar/morning"],
  R04: ["#/azkar/evening"],
  R05: ["#/azkar/before-sleep"],
  T01: ["#/azkar/comprehensive-duas"],
  T02: ["#/azkar/comprehensive-duas"],
  T04: ["#/friday/salawat"],
  T05: ["#/azkar/friday-kahf"],
  T06: ["#/azkar/fasting-ramadan"],
} as const satisfies Record<NotificationEvidenceId, readonly string[]>;

export function evidenceMatchesDestination(hash: string, id: unknown): id is NotificationEvidenceId {
  if (typeof id !== "string" || !Object.hasOwn(NOTIFICATION_EVIDENCE_DESTINATIONS, id)) return false;
  const destinations: readonly string[] = NOTIFICATION_EVIDENCE_DESTINATIONS[id as NotificationEvidenceId];
  return destinations.includes(hash.split("?")[0]!);
}

/** Only the source identity travels. Never accept externally supplied source text. */
export function notificationEvidenceRoute(hash: string, id: unknown): string {
  if (!evidenceMatchesDestination(hash, id)) return hash;
  const [path, search] = hash.split("?");
  const params = new URLSearchParams(search);
  params.set("evidence", id);
  return `${path}?${params}`;
}
