import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Vite preview does not interpret Cloudflare's _headers. Apply the configured
// global block to local fixture responses to test actual browser enforcement.
// This does not certify deployed Cloudflare or GitHub Pages configuration.
const globalBlock = readFileSync("public/_headers", "utf8").split(/\r?\n\s*\r?\n/)[0]!;
const securityHeaders = Object.fromEntries(
  globalBlock
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const separator = line.indexOf(":");
      return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
    }),
);

test("website headers allow ordinary reading @cross-browser", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", reduceMotion: true },
        profile: { displayName: "Guest", isGuest: true },
      }),
    );
  });
  await page.route("**/*", async (route) => {
    if (!route.request().isNavigationRequest()) return route.fallback();
    const response = await route.fetch();
    return route.fulfill({ response, headers: { ...response.headers(), ...securityHeaders } });
  });
  await page.goto("/");
  await expect(page.getByTestId("home-hero")).toBeVisible();
  await page.getByTestId("nav-azkar").click();
  await page.getByTestId("category-card-morning").click();
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await expect(page.getByTestId("counter-surface")).toBeVisible();
});

test("website headers prevent another page from framing functional content @cross-browser", async ({ page }) => {
  await page.route("**/security-unprotected.html", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<p id="framed-content">Reachable control fixture</p>',
    }),
  );
  await page.route("**/security-framed.html", (route) =>
    route.fulfill({
      contentType: "text/html",
      headers: securityHeaders,
      body: '<p id="framed-content">Sensitive action</p>',
    }),
  );
  await page.route("**/security-parent.html", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<iframe id="protected" src="/security-framed.html" onload="this.dataset.loaded=\'true\'"></iframe><iframe id="unprotected" src="/security-unprotected.html"></iframe>',
    }),
  );
  await page.goto("/security-parent.html");
  await expect(page.frameLocator("#unprotected").locator("#framed-content")).toBeVisible();
  await expect(page.locator("#protected")).toHaveAttribute("data-loaded", "true");
  await expect(page.frameLocator("#protected").locator("#framed-content")).toHaveCount(0);
});
