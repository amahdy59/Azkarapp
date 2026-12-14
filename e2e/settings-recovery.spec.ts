import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";

for (const language of ["ar", "en"] as const) {
  test(`preference reset preserves data on cancel and failed save, then retries in ${language} @cross-browser`, async ({
    page,
  }) => {
    const key = "azkarapp.state.v1";
    await page.addInitScript(
      ({ key, language }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        if (!localStorage.getItem(key))
          localStorage.setItem(
            key,
            JSON.stringify({ settings: { language, themeMode: "dark", textSize: "large" }, savedZikrIds: ["m-hm-75"] }),
          );
      },
      { key, language },
    );
    await page.goto("/#/settings/account-data");
    const reset = page.getByRole("button", { name: t(language, "accountData.preferencesAction"), exact: true });
    await expect(reset).toBeVisible();
    const readState = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), key);
    const original = await readState();
    await reset.focus();
    await reset.press("Enter");
    const dialog = page.getByRole("alertdialog");
    await dialog.getByRole("button", { name: t(language, "common.cancel"), exact: true }).click();
    await expect(reset).toBeFocused();
    expect(await readState()).toMatchObject({ settings: original.settings, savedZikrIds: original.savedZikrIds });
    await reset.click();
    await page.evaluate((key) => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) {
          Storage.prototype.setItem = write;
          throw new DOMException("Storage full", "QuotaExceededError");
        }
        return write.call(this, name, value);
      };
    }, key);
    const confirm = dialog.getByRole("button", { name: t(language, "common.reset"), exact: true });
    await confirm.click();
    await expect(dialog.getByRole("alert")).toHaveText(t(language, "accountData.preferencesSaveError"));
    expect(await readState()).toMatchObject({ settings: original.settings, savedZikrIds: original.savedZikrIds });
    await page.screenshot({ path: `output/playwright/settings-reset-failure-${language}.png`, fullPage: true });
    await confirm.click();
    await expect(dialog).toHaveCount(0);
    await expect.poll(async () => (await readState()).settings.textSize).toBe("medium");
    expect((await readState()).savedZikrIds).toEqual(original.savedZikrIds);
    await page.reload();
    expect((await readState()).savedZikrIds).toEqual(original.savedZikrIds);
    expect((await readState()).settings.textSize).toBe("medium");
  });
}
