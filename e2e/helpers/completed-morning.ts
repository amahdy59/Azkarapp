import type { Page } from "@playwright/test";

/** Open the same tab-history entry a finished repeat creates, for visual fixtures. */
export async function prepareCompletedMorningFixture(page: Page, level: "core" | "complete" = "complete") {
  await page.addInitScript((level) => {
    if (location.hash.split("?")[0] !== "#/completion") return;
    const now = Date.now();
    const token = "completed-morning-fixture";
    const entry = {
      view: "completion",
      finishedReading: { category: "morning", level, repeat: true, startedAt: now, finishedAt: now },
      token,
    };
    sessionStorage.setItem("azkarapp.finished-reading.v1", JSON.stringify(entry));
    history.replaceState(entry, "", `${location.pathname}${location.search}#/completion?entry=${token}`);
  }, level);
}

export async function openCompletedMorningFixture(page: Page, level: "core" | "complete" = "complete") {
  await prepareCompletedMorningFixture(page, level);
  await page.goto("/#/completion");
}
