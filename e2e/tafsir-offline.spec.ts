import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { TAFSIR_RELEASE } from "../src/app/content/tafsirAnchor";
import { TAFSIR_DATABASE } from "../src/app/content/tafsirStore";
import { tafsirText as tt } from "../src/app/i18n/tafsir";
import { formatNumerals } from "../src/app/formatting";
import { startOutageOrigin } from "./helpers/outage-origin";

test.use({ isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
async function seed(page: Page, language: "ar" | "en" = "en", storage?: "denied" | "quota") {
  await page.addInitScript(
    ({ language, storage, database }) => {
      if (storage === "denied")
        Object.defineProperty(window, "indexedDB", {
          get() {
            throw new DOMException("Denied", "SecurityError");
          },
        });
      if (storage === "quota") {
        const put = IDBObjectStore.prototype.put;
        const failing = new WeakSet<IDBTransaction>();
        IDBObjectStore.prototype.put = function (...args) {
          const transaction = this.transaction;
          const request = put.apply(this, args);
          if (transaction.db.name === database && !failing.has(transaction)) {
            // A failed storage write aborts the real transaction before any records commit.
            failing.add(transaction);
            request.addEventListener("success", () => transaction.abort(), { once: true });
          }
          return request;
        };
      }
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "light", reduceMotion: true },
            profile: { isGuest: true },
            mushafLayout: "single",
          }),
        );
    },
    { language, storage, database: TAFSIR_DATABASE },
  );
}
async function open(page: Page, navigate = true) {
  if (navigate) await page.goto("/#/quran/42");
  const marker = page.locator("button[data-ayah-key]").first();
  await expect(marker).toBeVisible();
  await marker.click({ button: "right" });
  const section = page.getByTestId("ayah-tafsir");
  await expect(section.getByTestId("tafsir-text")).not.toBeEmpty();
  await section.getByTestId("tafsir-offline").locator("summary").click();
  return section;
}
async function keys(page: Page) {
  return page.evaluate(
    (name) =>
      new Promise<string[]>((resolve, reject) => {
        const request = indexedDB.open(name);
        request.onerror = () => reject(new Error("DB unavailable"));
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction("resources");
          const result = transaction.objectStore("resources").getAllKeys();
          result.onsuccess = () => resolve(result.result.map(String));
          transaction.oncomplete = () => db.close();
        };
      }),
    TAFSIR_DATABASE,
  );
}

for (const language of ["ar", "en"] as const) {
  test(`saved tafsir survives reload without resource network and removes safely ${language} @cross-browser`, async ({
    page,
    baseURL,
  }, info) => {
    const origin = await startOutageOrigin(baseURL!);
    try {
      await seed(page, language);
      await page.goto(`${origin.url}/#/quran/42`);
      let section = await open(page, false);
      const text = await section.getByTestId("tafsir-text").textContent();
      await section.getByRole("button", { name: tt(language, "save"), exact: true }).click();
      await expect(section.getByTestId("tafsir-readiness")).toHaveText(tt(language, "saved"));
      await expect(section.getByTestId("tafsir-saved-count")).toHaveText(
        tt(language, "progress", { count: formatNumerals(1, language), total: formatNumerals(114, language) }),
      );
      // The installed worker takes control on the next navigation, as in offline-core.
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload();
      await open(page, false);
      await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker?.controller)).toBe(true);
      // Stop the test-owned origin: WebKit's offline emulation blocks even a
      // literal service-worker response (microsoft/playwright#42775).
      await origin.stop();
      await expect(fetch(origin.url)).rejects.toThrow();
      const response = await page.reload();
      expect(response?.fromServiceWorker()).toBe(true);
      section = await open(page, false);
      await expect(section.getByTestId("tafsir-text")).toHaveText(text!);
      await expect(section.getByTestId("tafsir-readiness")).toHaveText(tt(language, "saved"));
      await page.screenshot({ path: info.outputPath(`tafsir-${language}-saved-offline.png`) });
      const remove = section.getByRole("button", { name: tt(language, "remove"), exact: true });
      await remove.focus();
      await remove.press("Enter");
      const confirm = page.getByRole("alertdialog");
      await confirm.getByRole("button", { name: tt(language, "confirm"), exact: true }).click();
      await expect(confirm).not.toBeVisible();
      await expect(remove).toBeFocused();
      await expect.poll(async () => (await keys(page)).filter((key) => key.startsWith("chapter:"))).toHaveLength(0);
      await expect(page.getByTestId("ayah-sheet-text")).not.toBeEmpty();
    } finally {
      await origin.stop();
    }
  });
}

for (const storage of ["denied", "quota"] as const) {
  test(`storage ${storage} preserves visit-only reading without false readiness @cross-browser`, async ({
    page,
  }, info) => {
    await seed(page, "en", storage);
    const section = await open(page);
    if (storage === "quota") await section.getByRole("button", { name: tt("en", "save"), exact: true }).click();
    await expect(section.getByRole("alert")).toHaveText(tt("en", "offlineError"));
    await expect(section.getByTestId("tafsir-readiness")).toHaveText(tt("en", "memory"));
    await expect(section.getByTestId("tafsir-text")).not.toBeEmpty();
    await expect(section.getByTestId("tafsir-saved-count")).toHaveText(tt("en", "progress", { count: 0, total: 114 }));
    if (storage === "quota") expect((await keys(page)).filter((key) => key.startsWith("chapter:"))).toHaveLength(0);
    await page.screenshot({ path: info.outputPath(`tafsir-storage-${storage}.png`) });
  });
}

test("corrupt saved bytes are withheld, remain removable, and explicit save repairs them @cross-browser", async ({
  page,
}) => {
  await seed(page);
  let section = await open(page);
  await section.getByRole("button", { name: tt("en", "save"), exact: true }).click();
  await expect(section.getByTestId("tafsir-readiness")).toHaveText(tt("en", "saved"));
  await page.evaluate(
    ({ name, release }) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open(name);
        request.onerror = () => reject(new Error("DB unavailable"));
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction("resources", "readwrite");
          transaction.objectStore("resources").put({ id: `chapter:${release}:2`, data: new Uint8Array([0]).buffer });
          transaction.oncomplete = () => {
            db.close();
            resolve();
          };
          transaction.onerror = () => reject(new Error("Failed fixture corruption"));
        };
      }),
    { name: TAFSIR_DATABASE, release: TAFSIR_RELEASE },
  );
  await page.route("**/__tafsir-assets__/**", (route) => route.abort());
  await page.reload();
  await page.locator("button[data-ayah-key]").first().click({ button: "right" });
  section = page.getByTestId("ayah-tafsir");
  await expect(section).toContainText(tt("en", "unavailable"));
  await expect(page.getByTestId("ayah-sheet-text")).not.toBeEmpty();
  await section.getByTestId("tafsir-offline").locator("summary").click();
  await expect(section.getByRole("button", { name: tt("en", "remove"), exact: true })).toHaveAttribute(
    "aria-disabled",
    "false",
  );
  await page.unroute("**/__tafsir-assets__/**");
  await section.getByRole("button", { name: tt("en", "retry"), exact: true }).click();
  await expect(section.getByTestId("tafsir-text")).not.toBeEmpty();
  await expect(section.getByTestId("tafsir-readiness")).toHaveText(tt("en", "memory"));
  await section.getByRole("button", { name: tt("en", "save"), exact: true }).click();
  await expect(section.getByTestId("tafsir-readiness")).toHaveText(tt("en", "saved"));
});

test("full download cancels with verified partial chapters and resumes all 114 offline @cross-browser", async ({
  page,
}, info) => {
  await seed(page);
  let section = await open(page);
  let release!: () => void;
  let requested!: () => void;
  let finished!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const started = new Promise<void>((resolve) => (requested = resolve));
  const handled = new Promise<void>((resolve) => (finished = resolve));
  await page.route("**/__tafsir-assets__/**/3.json.gz", async (route) => {
    requested();
    await gate;
    try {
      await route.fulfill({
        body: await readFile(`docs/external-sources/tafsir-muyassar/${TAFSIR_RELEASE}/3.json.gz`),
        contentType: "application/gzip",
      });
    } catch {
      /* Cancellation may have already ended the intercepted request. */
    } finally {
      finished();
    }
  });
  await section.getByRole("button", { name: tt("en", "all"), exact: true }).click();
  await started;
  await section.getByRole("button", { name: tt("en", "cancel"), exact: true }).click();
  release();
  await handled;
  await expect.poll(async () => (await keys(page)).filter((key) => key.startsWith("chapter:"))).toHaveLength(2);
  await page.unroute("**/__tafsir-assets__/**/3.json.gz");
  await section.getByRole("button", { name: tt("en", "all"), exact: true }).click();
  await expect(section.getByTestId("tafsir-saved-count")).toHaveText(tt("en", "progress", { count: 114, total: 114 }), {
    timeout: 45000,
  });
  expect((await keys(page)).filter((key) => key.startsWith("chapter:"))).toHaveLength(114);
  await page.route("**/__tafsir-assets__/**", (route) => route.abort());
  await page.reload();
  section = await open(page);
  await expect(section.getByTestId("tafsir-readiness")).toHaveText(tt("en", "saved"));
  await page.screenshot({ path: info.outputPath("tafsir-complete-pack-offline.png") });
});
