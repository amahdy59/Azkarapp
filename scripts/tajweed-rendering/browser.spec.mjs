/* global window, navigator, document, innerWidth, caches, Response, indexedDB, IDBFactory, IDBObjectStore, DOMException, TextEncoder */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile, writeFile, mkdir } from "node:fs/promises";
const OUT = "output/tajweed-rendering-3";
const CACHE = "azkar-tajweed-rendering-lab-v1";
const ready = async (page) => expect(page.locator("html")).toHaveAttribute("data-ready", "true");
async function change(page, id, value) {
  await page.locator("#" + id).selectOption(value);
  await ready(page);
}
async function metrics(page) {
  return page.evaluate(() => window.labMetrics());
}
async function assertPage(page) {
  const m = await metrics(page);
  expect(m.error).toBe("");
  for (const p of m.panes) {
    expect(p.overflow).toBe(false);
    if (p.slots) expect(p.slots).toBe(15);
  }
  expect(await page.locator("#control").getAttribute("aria-hidden")).toBe("true");
  return m;
}
async function save(page) {
  await page.locator("#save").click();
  await expect(page.locator("#status")).toHaveText("Saved resources verified");
}
test("sample edition identities and four rendering alternatives", async ({ page }, info) => {
  await page.goto("/");
  await ready(page);
  const results = [];
  for (const n of [1, 2, 3, 42, 106, 120, 121, 293, 477, 603, 604]) {
    await change(page, "page", String(n));
    const m = await assertPage(page);
    const resource = JSON.parse(await readFile(`${OUT}/assets/p${n}.json`, "utf8"));
    expect(m.panes[0].words).toBe(resource.v2.length);
    expect(m.panes[1].words).toBe(resource.v4.length);
    expect(m.panes[1].paint).toBe("colour");
    results.push(m);
  }
  await change(page, "page", "42");
  for (const mode of ["v4", "colrv1", "svg", "unicode"])
    for (const theme of ["light", "dark", "midnight"]) {
      await change(page, "mode", mode);
      await change(page, "theme", theme);
      results.push(await assertPage(page));
      await page.locator("#candidate").screenshot({ path: info.outputPath(`${mode}-${theme}.png`) });
    }
  await mkdir(OUT, { recursive: true });
  await writeFile(`${OUT}/${info.project.name}-rendering.json`, JSON.stringify(results, null, 2));
});
test("RTL LTR responsive geometry keyboard copy and semantic path", async ({ page }, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          window.labCopied = text;
        },
      },
    });
  });
  await page.goto("/");
  await ready(page);
  await change(page, "page", "42");
  const states = [];
  for (const language of ["en", "ar"])
    for (const [name, width, height, text] of [
      ["desktop", 1440, 1050, 100],
      ["tablet", 820, 1180, 100],
      ["phone", 390, 844, 100],
      ["320-text200", 320, 780, 200],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = `${size}%`;
      }, text);
      await change(page, "language", language);
      await page.locator("#word").selectOption("2:255:20");
      await expect(page.locator("#selection")).toHaveText("مَن");
      await page.locator("#word").focus();
      await expect(page.locator("#word")).toBeFocused();
      await page.locator("#copy").click();
      expect(await page.evaluate(() => window.labCopied)).toBe("مَن");
      const geometry = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        targets: [...document.querySelectorAll("button,select,summary")].map((n) => ({
          height: n.getBoundingClientRect().height,
          width: n.getBoundingClientRect().width,
        })),
      }));
      expect(geometry.overflow).toBe(false);
      for (const target of geometry.targets) {
        expect(target.height).toBeGreaterThanOrEqual(44);
        expect(target.width).toBeGreaterThanOrEqual(44);
      }
      states.push(await assertPage(page));
      await page.locator("#candidate").scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath(`${language}-${name}.png`) });
      if (name === "desktop")
        await page.screenshot({ path: info.outputPath(`${language}-comparison-full.png`), fullPage: true });
    }
  await page.locator("#transcript").evaluate((n) => (n.open = true));
  const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(scan.violations).toEqual([]);
  await page.emulateMedia({ forcedColors: "active" });
  await ready(page);
  expect((await metrics(page)).panes.every((p) => p.slots === 0)).toBe(true);
  await page.screenshot({ path: info.outputPath("forced-colours.png") });
  await writeFile(`${OUT}/${info.project.name}-responsive.json`, JSON.stringify(states, null, 2));
});
test("explicit save fresh resource-offline reload and cache-scoped removal", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const savedCount = () =>
    page.evaluate(
      async (cache) =>
        new Promise((resolve, reject) => {
          const r = indexedDB.open(cache, 1);
          r.onsuccess = () => {
            const db = r.result,
              tx = db.transaction("resources", "readonly"),
              q = tx.objectStore("resources").count();
            tx.oncomplete = () => {
              db.close();
              resolve(q.result);
            };
            tx.onerror = () => reject(tx.error);
          };
        }),
      CACHE,
    );
  expect(await savedCount()).toBe(0);
  expect(await page.evaluate(() => caches.keys())).not.toContain(CACHE);
  await save(page);
  await page.evaluate(async () => {
    const c = await caches.open("lab-unrelated-sentinel");
    await c.put("/sentinel", new Response("keep"));
  });
  await page.route("**/assets/**", (r) => r.abort());
  await page.reload();
  await ready(page);
  await expect(page.locator("#status")).toHaveText("Saved resources verified");
  expect((await metrics(page)).panes[1].paint).toBe("colour");
  await page.unroute("**/assets/**");
  await page.locator("#remove").click();
  await expect(page.locator("#status")).toHaveText("Lab downloads removed");
  const keys = await page.evaluate(() => caches.keys());
  expect(keys).not.toContain(CACHE);
  expect(keys).toContain("lab-unrelated-sentinel");
  expect(await savedCount()).toBe(0);
});
for (const fault of ["font-corrupt", "font-missing", "data-corrupt", "denied", "quota", "cached-corrupt"])
  test(`recovery: ${fault}`, async ({ page }) => {
    if (fault === "denied" || fault === "quota")
      await page.addInitScript(
        ({ cache, fault }) => {
          const open = IDBFactory.prototype.open;
          IDBFactory.prototype.open = function (name, ...args) {
            if (name === cache && fault === "denied") {
              document.documentElement.dataset.fault = "yes";
              throw new DOMException("Denied", "SecurityError");
            }
            return open.call(this, name, ...args);
          };
          const put = IDBObjectStore.prototype.put;
          IDBObjectStore.prototype.put = function (value, key) {
            if (this.transaction.db.name === cache && fault === "quota") {
              document.documentElement.dataset.fault = "yes";
              throw new DOMException("Full", "QuotaExceededError");
            }
            return put.call(this, value, key);
          };
        },
        { cache: CACHE, fault },
      );
    if (fault === "font-corrupt")
      await page.route("**/p1-v4.woff2", (r) => r.fulfill({ body: "wrong", contentType: "font/woff2" }));
    if (fault === "font-missing") await page.route("**/p1-v4.woff2", (r) => r.abort());
    if (fault === "data-corrupt")
      await page.route("**/p1.json", (r) => r.fulfill({ body: "{}", contentType: "application/json" }));
    await page.goto("/");
    if (fault === "data-corrupt") {
      await expect(page.locator("html")).toHaveAttribute("data-ready", "error");
      await expect(page.locator("#error")).not.toBeEmpty();
      await expect(page.locator(".glyph")).toHaveCount(0);
      return;
    }
    await ready(page);
    if (fault.startsWith("font-")) {
      await expect(page.locator("#error")).not.toBeEmpty();
      expect((await metrics(page)).panes.every((p) => p.slots === 0)).toBe(true);
      await expect(page.locator("#semantic")).toContainText("بِسْمِ");
      return;
    }
    if (fault === "cached-corrupt") {
      await save(page);
      await page.evaluate(async (cache) => {
        await new Promise((resolve, reject) => {
          const r = indexedDB.open(cache, 1);
          r.onsuccess = () => {
            const db = r.result,
              tx = db.transaction("resources", "readwrite");
            tx.objectStore("resources").put(new TextEncoder().encode("corrupt").buffer, "/assets/p1-v4.woff2");
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onerror = () => reject(tx.error);
          };
        });
      }, CACHE);
      await page.route("**/assets/**", (r) => r.abort());
      await page.reload();
      await ready(page);
      await expect(page.locator("#error")).not.toBeEmpty();
      await expect(page.locator("#status")).not.toHaveText("Saved resources verified");
      return;
    }
    await page.locator("#save").click();
    await expect(page.locator("#error")).toHaveText("Could not save. Visit reading remains available.");
    await expect(page.locator("html")).toHaveAttribute("data-fault", "yes");
    await expect(page.locator("#status")).toHaveText("Ready for this visit");
    expect((await metrics(page)).panes[1].paint).toBe("colour");
  });
