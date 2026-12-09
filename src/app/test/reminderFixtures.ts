import type { ReminderSettings } from "../types";
import { DEFAULT_APP_STATE } from "../state";

/** Explicit opt-outs for tests that isolate one schedule from the enabled defaults. */
export const REMINDERS_OFF: ReminderSettings = {
  ...DEFAULT_APP_STATE.settings.reminders,
  prayer: { ...DEFAULT_APP_STATE.settings.reminders.prayer, enabled: false },
  morning: { ...DEFAULT_APP_STATE.settings.reminders.morning, enabled: false },
  evening: { ...DEFAULT_APP_STATE.settings.reminders.evening, enabled: false },
  before_sleep: { ...DEFAULT_APP_STATE.settings.reminders.before_sleep, enabled: false },
  after_prayer: { ...DEFAULT_APP_STATE.settings.reminders.after_prayer, enabled: false },
  friday: { enabled: false },
  fridayDua: { enabled: false },
  beforeFajrDua: { enabled: false },
  fridaySalawat: { enabled: false },
  fastingPreparation: { enabled: false },
};
