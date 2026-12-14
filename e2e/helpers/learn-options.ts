import { expect, type Locator } from "@playwright/test";
export async function chooseLearnOption(trigger: Locator, choice: string | { label: string } | { index: number }) {
  await trigger.click();
  const list = trigger.page().getByRole("listbox");
  const option =
    typeof choice === "string"
      ? list.locator(`[data-option-value="${choice}"]`)
      : "label" in choice
        ? list.getByRole("option", { name: choice.label, exact: true })
        : list.getByRole("option").nth(choice.index);
  await option.click();
}
export async function expectLearnOptions(trigger: Locator, count: number) {
  await trigger.click();
  await expect(trigger.page().getByRole("listbox").getByRole("option")).toHaveCount(count);
  await trigger.page().keyboard.press("Escape");
}
