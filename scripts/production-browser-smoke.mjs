/* global localStorage, navigator */
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { chromium, expect } from "@playwright/test";

/** Match the artifact's deployed base: root on Cloudflare, repository path on GitHub Pages. */
export function validateArtifactBase(value = "/Azkarapp/") {
  assert(/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(value), "Use a local absolute artifact base path");
  return value;
}

export function validateSmokeTarget(rawUrl, expectedSha) {
  const url = new URL(rawUrl);
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  assert(url.protocol === "https:" || (local && url.protocol === "http:"), "Smoke requires HTTPS or loopback");
  assert(!url.username && !url.password && !url.search && !url.hash, "Use a clean application base URL");
  assert(/^[a-f0-9]{40}$/.test(expectedSha), "An exact expected commit SHA is required");
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}

export function verifyDeploymentIdentity(metadata, expectedSha, { allowLocalReview = false } = {}) {
  assert.equal(metadata?.sha, expectedSha, "The browser target is not the verified release commit");
  assert(!metadata.localReview || allowLocalReview, "A local review artifact cannot identify a production release");
}

// An active worker can still be activating. Reload only once the worker for
// this document is ready to control the next navigation.
export async function hasActivatedWorker(container = navigator.serviceWorker) {
  return (await container.getRegistration())?.active?.state === "activated";
}

// Measure app readiness on the loopback artifact independently of public network latency.
export function verifyHomeStartup(milliseconds) {
  assert(Number.isFinite(milliseconds) && milliseconds > 0, "Missing Home readiness measurement");
  assert(milliseconds <= 5000, "Home exceeded the 5 s candidate budget (" + milliseconds + " ms)");
}

/** Fresh disposable guest contexts; never writes an account or production API. */
export async function productionBrowserSmoke({ baseUrl, expectedSha, outputDir }) {
  const target = validateSmokeTarget(baseUrl, expectedSha);
  await mkdir(outputDir, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  let localReview = false;
  try {
    for (const language of ["ar", "en"]) {
      const context = await browser.newContext({ reducedMotion: "reduce", timezoneId: "Africa/Cairo" });
      try {
        await context.route("**/*", (route) =>
          ["GET", "HEAD"].includes(route.request().method()) ? route.continue() : route.abort(),
        );
        await context.addInitScript((language) => {
          if (localStorage.getItem("azkarapp.onboarding-complete.v1")) return;
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, reduceMotion: true, themeMode: "light", appMaterial: "solid" },
              profile: { isGuest: true },
            }),
          );
        }, language);
        const page = await context.newPage();
        const errors = [];
        let reportedErrors = 0;
        await page.exposeFunction("recordSmokeError", () => {
          reportedErrors++;
        });
        await page.addInitScript(() => {
          globalThis.addEventListener("azkar:telemetry", (event) => {
            if (event.detail?.type === "error") void globalThis.recordSmokeError();
          });
        });
        page.on("pageerror", (error) => errors.push(error.message));
        const metadata = await context.request.get(new URL(`deployment-meta.json?smoke=${Date.now()}`, target).href);
        assert.equal(metadata.status(), 200, "Deployment metadata is unavailable");
        const identity = await metadata.json();
        verifyDeploymentIdentity(identity, expectedSha, {
          allowLocalReview: ["127.0.0.1", "localhost", "[::1]"].includes(target.hostname),
        });
        localReview = identity.localReview === true;
        await page.goto(target.href);
        await expect(page.getByTestId("home-hero")).toBeVisible({ timeout: 30000 });
        await expect(page.locator("html")).toHaveAttribute("dir", language === "ar" ? "rtl" : "ltr");

        const homeReadyMs = await page.evaluate(() => Math.ceil(globalThis.performance.now()));
        console.log(language + " Home ready in " + homeReadyMs + " ms");
        if (target.hostname === "127.0.0.1" || target.hostname === "localhost") verifyHomeStartup(homeReadyMs);

        await page.goto(`${target.href}#/settings/appearance`);
        await page.getByTestId("theme-option-dark").click();
        await expect(page.locator("html")).toHaveClass(/theme-dark/);
        await expect
          .poll(() =>
            page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1") || "{}").settings?.themeMode),
          )
          .toBe("dark");
        await page.reload();
        await expect(page.getByTestId("theme-option-dark")).toHaveAttribute("aria-checked", "true", { timeout: 30000 });

        await page.goto(`${target.href}#/learn/dalil-al-mutamir-full/p-7?lang=${language}`);
        const content = page.getByTestId("learning-content");
        await expect(content).toHaveAttribute("lang", language, { timeout: 30000 });
        await expect(content).not.toHaveText("");
        const bookmark = page.locator(".learn-bookmark-button");
        await bookmark.click();
        await expect(bookmark).toHaveAttribute("aria-pressed", "true");
        await page.reload();
        await expect(page.locator(".learn-bookmark-button")).toHaveAttribute("aria-pressed", "true", {
          timeout: 30000,
        });
        await page.screenshot({ path: path.join(outputDir, `book-${language}.png`) });

        await expect.poll(() => page.evaluate(hasActivatedWorker), { timeout: 180_000 }).toBe(true);
        await page.reload();
        await expect
          .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 30_000 })
          .toBe(true);
        await context.setOffline(true);
        await page.goto(`${target.href}#/azkar/morning/1`);
        await page.reload();
        await expect(page.getByTestId("counter-surface")).toBeVisible({ timeout: 30000 });
        await page.goto(`${target.href}#/settings/appearance`);
        await expect(page.getByTestId("theme-option-dark")).toHaveAttribute("aria-checked", "true", { timeout: 30000 });
        assert.deepEqual(errors, [], "The ordinary production app raised an uncaught error");
        results.push({
          language,
          homeReadyMs,
          reportedErrors,
          home: true,
          settingsReload: true,
          bookBookmarkReload: true,
          offlineReader: true,
        });
      } finally {
        await context.close();
      }
    }
    await writeFile(
      path.join(outputDir, "result.json"),
      JSON.stringify({ url: target.href, sha: expectedSha, localReview, results }, null, 2) + "\n",
    );
    console.log(
      `${localReview ? "Local production-artifact" : "Production"} browser smoke passed: Arabic/English, expected metadata identity, persisted settings/bookmarks and offline reading.`,
    );
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let server;
  try {
    const [, , urlOrDirectory, expectedSha, artifactBase] = process.argv;
    let baseUrl = urlOrDirectory;
    if (urlOrDirectory && !/^https?:/.test(urlOrDirectory)) {
      const { preview } = await import("vite");
      server = await preview({
        mode: "production",
        base: validateArtifactBase(artifactBase),
        build: { outDir: path.resolve(urlOrDirectory) },
        preview: { host: "127.0.0.1", port: 0, strictPort: false },
      });
      baseUrl = server.resolvedUrls.local[0];
    }
    await productionBrowserSmoke({
      baseUrl,
      expectedSha,
      outputDir: process.env.PRODUCTION_SMOKE_OUTPUT || "output/production-browser-smoke",
    });
  } finally {
    if (server) await new Promise((resolve) => server.httpServer.close(resolve));
  }
}
