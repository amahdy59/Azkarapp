import { expect, test } from "@playwright/test";
import { MOTION_PROFILES, runMotionEndpointAudit } from "./helpers/motion-audit";

const families = {
  primary: ["/home", "/quran-wird", "/azkar", "/azkar/saved", "/progress/month", "/settings"],
  reading: ["/quran", "/azkar/morning", "/azkar/morning/1", "/learn/al-mukhtar/p-4"],
  tools: ["/more", "/learn", "/qibla", "/counter"],
} as const;

for (const [language, mode, width] of MOTION_PROFILES)
  for (const [family, routes] of Object.entries(families))
    for (const route of routes)
      test(`page motion endpoints ${family} ${language} ${mode}: ${route} @cross-browser`, async ({ page }, info) =>
        runMotionEndpointAudit({ route, language, mode, width, page, info }));

test("route snapshot motion stops when preferences change during an active transition @cross-browser", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", appMaterial: "solid", reduceMotion: false },
        profile: { isGuest: true },
      }),
    );
  });
  await page.goto("/#/home");
  await expect(page.getByTestId("home-prayer-interval")).toBeVisible();
  const native = await page.evaluate(() => typeof document.startViewTransition === "function");
  if (native) {
    const result = await page.evaluate(async () => {
      const transition = document.startViewTransition(() => {
        document.getElementById("main-content")!.dataset.motionProbe = "1";
      });
      await transition.ready;
      const duration = getComputedStyle(
        document.documentElement,
        "::view-transition-new(app-content)",
      ).animationDuration;
      document.documentElement.classList.add("reduce-motion");
      const stopped = getComputedStyle(document.documentElement, "::view-transition-new(app-content)").animationName;
      await transition.finished;
      return { duration, stopped };
    });
    expect(result.duration).toBe("0.22s");
    expect(result.stopped).toBe("none");
  }
  await page.locator("html").evaluate((node) => node.classList.add("reduce-motion"));
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement, "::view-transition-new(app-content)").animationName,
    ),
  ).toBe("none");
  await page.locator("html").evaluate((node) => node.classList.remove("reduce-motion"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement, "::view-transition-new(app-content)").animationName,
    ),
  ).toBe("none");
  await expect(page.getByTestId("home-prayer-interval")).toBeVisible();
});
