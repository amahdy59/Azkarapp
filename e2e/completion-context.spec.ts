import { expect, test } from "@playwright/test";
import { getAzkarForPrayer } from "../src/app/content/azkarCore";

test.use({ serviceWorkers: "block" });

test("after-prayer completion refresh continues the same prayer @cross-browser", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-01T10:00:00Z"));
  const core = getAzkarForPrayer("fajr", "core").map((item) => item.id);
  const all = getAzkarForPrayer("fajr", "complete");
  const next = all.findIndex((item) => !core.includes(item.id));
  await page.addInitScript(
    ({ core }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          profile: { isGuest: true },
          settings: { language: "en", reduceMotion: true, routineModes: { after_prayer: "core" } },
          dailyCompletions: [
            {
              dayKey: "2026-12-01",
              category: "after_prayer",
              timeZone: "Africa/Cairo",
              completionLevel: "core",
              subCategory: "fajr",
            },
          ],
          completed: { after_prayer: core.map((id) => `fajr:${id}`) },
        }),
      );
      const entry = {
        view: "completion",
        token: "fajr-core-fixture",
        finishedReading: {
          category: "after_prayer",
          prayer: "fajr",
          level: "core",
          startedAt: Date.now() - 60000,
          finishedAt: Date.now(),
          repeat: true,
        },
      };
      sessionStorage.setItem("azkarapp.finished-reading.v1", JSON.stringify(entry));
      history.replaceState(entry, "");
    },
    { core },
  );
  await page.goto("/#/completion?entry=fajr-core-fixture");
  await expect(page.getByTestId("completion-actions")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /Continue with/ }).click();
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`#/azkar/after-prayer/${Math.max(0, next) + 1}.*prayer=fajr`));
});

test("an expired completion returns Home without writing a session", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    history.replaceState(
      {
        view: "completion",
        finishedReading: { category: "morning", level: "complete", startedAt: 0, finishedAt: 1000, repeat: true },
      },
      "",
    );
  });
  await page.goto("/#/completion");
  await expect(page).toHaveURL(/#\/home$/u);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1") || "{}").sessions ?? []),
  ).toEqual([]);
});
