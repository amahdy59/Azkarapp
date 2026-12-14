/** One preference for optional card photography; retain either legacy opt-out. */
export function cardImagePreference(settings: unknown, fallback = false): boolean {
  if (!settings || typeof settings !== "object") return fallback;
  const { categoryImages, homeWirdImages } = settings as Record<string, unknown>;
  if (categoryImages === false || homeWirdImages === false) return false;
  if (categoryImages === true || homeWirdImages === true) return true;
  return fallback;
}
