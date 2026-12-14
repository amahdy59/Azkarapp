import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("backup restore preserves local data on cancel and failed save, then retries @cross-browser", async ({ page }) => {
  const key = "azkarapp.state.v1";
  await page.addInitScript((key) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({ settings: { language: "en" }, savedZikrIds: ["m-hm-75"] }));
    }
  }, key);
  await page.goto("/#/settings/account-data");
  const readState = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), key);
  const choose = page.getByRole("button", { name: "Choose backup file" });
  await expect(choose).toBeVisible();
  const original = await readState();
  const downloadStarted = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export a restorable backup", exact: true }).click();
  const download = await downloadStarted;
  const exported = JSON.parse(await readFile((await download.path())!, "utf8"));
  expect(exported).toMatchObject({
    format: "azkarapp-backup",
    version: 1,
    state: { savedZikrIds: ["m-hm-75"], settings: { language: "en" } },
  });
  const imported = { ...original, settings: { ...original.settings, language: "ar" }, savedZikrIds: ["m-hm-75a"] };
  const input = page.locator('input[type="file"][accept="application/json,.json"]');
  const select = (state: unknown) =>
    input.setInputFiles({
      name: "backup.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ format: "azkarapp-backup", version: 1, state })),
    });
  await select({});
  await expect(page.getByRole("alert").filter({ hasText: "valid wa-zaker backup" })).toBeVisible();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toHaveCount(0);
  await choose.focus();
  await select(imported);
  await dialog.getByRole("button", { name: "Cancel" }).press("Enter");
  await expect(choose).toBeFocused();
  const originalValues = { settings: { language: "en" }, savedZikrIds: ["m-hm-75"] };
  expect(await readState()).toMatchObject(originalValues);
  await select(imported);
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key && JSON.parse(value).settings.language === "ar") {
        Storage.prototype.setItem = write;
        throw new DOMException("Storage full", "QuotaExceededError");
      }
      return write.call(this, name, value);
    };
  }, key);
  const restore = dialog.getByRole("button", { name: "Restore backup" });
  await restore.click();
  await expect(dialog.getByRole("alert")).toContainText("Check available storage");
  expect(await readState()).toMatchObject(originalValues);
  await restore.click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  expect(await readState()).toMatchObject({ settings: { language: "ar" }, savedZikrIds: ["m-hm-75a"] });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  expect(await readState()).toMatchObject({ settings: { language: "ar" }, savedZikrIds: ["m-hm-75a"] });
});
