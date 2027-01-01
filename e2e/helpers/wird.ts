import { expect, type Page } from "@playwright/test";
import { t } from "../../src/app/i18n";
import type { AppLanguage } from "../../src/app/types";

export async function chooseWirdOption(
  page: Page,
  language: AppLanguage,
  field: "plan" | "schedule" | "section" | "pace",
  option: string,
) {
  const label = { plan: "planType", schedule: "completionSchedule", section: "sectionType", pace: "dailyPaceLabel" };
  const keys = {
    plan: {
      daily: "planDailyAmount",
      repeating: "planRepeatChoice",
      scheduled: "planScheduledChoice",
      free: "planFreeReading",
    },
    schedule: { hijriMonth: "scheduleHijriEnd", gregorianMonth: "scheduleGregorianEnd", custom: "scheduleCustom" },
    section: { juz: "repeatingScopeJuz", surah: "repeatingScopeSurah", custom: "repeatingScopeCustom" },
    pace: {
      fourPages: "dailyPaceFourPages",
      halfJuz: "dailyPaceHalfJuz",
      oneJuz: "dailyPaceOneJuz",
      custom: "dailyPaceCustom",
    },
  };
  const control = page.getByRole("combobox", { name: t(language, `mushaf.${label[field]}`), exact: true });
  const name = t(language, `mushaf.${(keys[field] as Record<string, string>)[option]}`);
  await control.click();
  const list = page.getByRole("listbox");
  await expect(list).toHaveAttribute("data-dropdown-surface", "");
  await list.getByRole("option", { name, exact: true }).click();
  await expect(control).toHaveAttribute("data-selected-value", option);
  await expect(control).toBeFocused();
}
