import { test, expect } from "@playwright/test";
import { tajweedText as tt } from "../src/app/i18n/tajweed";
import { TAJWEED_CACHE } from "../src/app/content/tajweedStudy";

test.use({ isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
for (const failure of ["denied", "quota"] as const) {
  test(`study storage ${failure} keeps visit reading and avoids false saved status @cross-browser`, async ({
    page,
  }) => {
    await page.addInitScript(
      ({ failure, name }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language: "en", themeMode: "light", reduceMotion: true },
            profile: { isGuest: true },
            mushafLayout: "single",
          }),
        );
        let failures = 0;
        const mark = () => {
          document.documentElement.dataset.studyFailureCount = String(++failures);
        };
        const originalOpen = CacheStorage.prototype.open;
        CacheStorage.prototype.open = async function (cacheName: string) {
          if (cacheName === name && failure === "denied") {
            mark();
            throw new DOMException("Denied", "SecurityError");
          }
          return originalOpen.call(this, cacheName);
        };
        const originalPut = Cache.prototype.put;
        Cache.prototype.put = async function (request, response) {
          const url = typeof request === "string" ? request : request instanceof URL ? request.href : request.url;
          if (failure === "quota" && url.includes("/__tajweed-assets__/")) {
            mark();
            throw new DOMException("Quota", "QuotaExceededError");
          }
          return originalPut.call(this, request, response);
        };
      },
      { failure, name: TAJWEED_CACHE },
    );
    await page.goto("/#/quran/42");
    await page.locator('button[data-ayah-key="2:255"]').first().click({ button: "right" });
    const section = page.getByTestId("ayah-tajweed");
    await section.locator("summary").first().click();
    await expect(section.getByTestId("tajweed-rule")).not.toHaveCount(0);
    await section.getByRole("button", { name: tt("en", "save"), exact: true }).click();
    await expect(section.getByRole("alert")).toHaveText(tt("en", "errorSave"));
    await expect(section.getByRole("status")).toHaveText(tt("en", "visit"));
    expect(Number(await page.locator("html").getAttribute("data-study-failure-count"))).toBeGreaterThan(0);
    await expect(section.getByTestId("tajweed-rule")).not.toHaveCount(0);
  });
}
