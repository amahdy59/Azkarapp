import type evidence from "./notificationEvidence.json";
import { prayerNotificationsT } from "../i18n/prayerNotifications";
import type { AppLanguage } from "../types";

/** Editorial summaries keyed to the unchanged evidence selected for full source detail. */
export function notificationShortBenefit(language: AppLanguage, id: keyof typeof evidence): string {
  return prayerNotificationsT(language, `benefits.${id}`);
}
