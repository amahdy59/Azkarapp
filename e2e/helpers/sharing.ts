import { expect, type Locator } from "@playwright/test";

/** Quick Share format bar, Customize controls, and footer actions keep full labels, usable targets and clear borders. */
export async function expectSharingStepGeometry(studio: Locator) {
  const buttons = studio.locator(
    '[data-testid="share-format-bar"] button:visible, [data-testid="sharing-palette"] button:visible, [data-testid="share-format-select"]:visible, [data-testid="sharing-export-actions"] button:visible, [data-testid="sharing-actions"] > button:visible',
  );
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);
  for (const button of await buttons.all()) {
    await button.scrollIntoViewIfNeeded();
    const item = await button.evaluate((element) => {
      const label = element.querySelector("span")?.getBoundingClientRect() ?? element.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      return {
        width: box.width,
        height: box.height,
        labelInside:
          label.left >= box.left - 2 &&
          label.right <= box.right + 2 &&
          label.top >= box.top - 2 &&
          label.bottom <= box.bottom + 2,
        disabled: element.matches(":disabled"),
        hit: element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
      };
    });
    expect(item.width).toBeGreaterThanOrEqual(44);
    expect(item.height).toBeGreaterThanOrEqual(44);
    expect(item.labelInside).toBe(true);
    expect(item.disabled || item.hit).toBe(true);
  }
}

/** Move smoothly between Quick Share, Customize, and Select Cards. */
export async function sharingStep(studio: Locator, step: "content" | "design" | "share") {
  await expect(studio).toBeVisible();
  const custom = studio.getByRole("radio", { name: /^(Custom design|تصميم مخصص)$/u });
  if ((await custom.count()) && !(await custom.isChecked())) {
    await custom.check();
    await expect(studio.locator(".sharing-collection")).not.toHaveAttribute("data-curated", "true");
  }
  if (step === "share") {
    const back = studio.getByRole("button", { name: /^(Back to preview|العودة للمعاينة)$/u });
    if (await back.count()) {
      await back.last().click();
      await expect(studio.getByTestId("sharing-preview")).toBeVisible();
    }
    return;
  }
  const backFromSelect = studio.getByTestId("sharing-scroll").getByRole("radio", {
    name: /^(This card|هذه البطاقة|All cards|كل البطاقات|Selected cards|بطاقات مختارة)$/u,
  });
  if (await backFromSelect.count()) {
    await studio
      .getByRole("button", { name: /^(Back to preview|العودة للمعاينة)$/u })
      .last()
      .click();
  }
  const formatSelect = studio.getByTestId("share-format-select");
  if (!(await formatSelect.isVisible())) {
    const customize = studio.getByRole("button", {
      name: /^(Customize look & content|تخصيص التصميم والمحتوى)$/u,
    });
    await customize.click();
    await expect(formatSelect).toBeVisible();
  }
}

export async function sharingContent(studio: Locator) {
  await sharingStep(studio, "content");
  const disclosure = studio.getByText(/^(Customize content|تخصيص المحتوى)$/u).locator("xpath=ancestor::details[1]");
  if ((await disclosure.count()) && !(await disclosure.evaluate((node) => (node as HTMLDetailsElement).open)))
    await disclosure.locator("summary").click();
}

/** Single-reader regressions explicitly choose the individual text from the prepared-first entry. */
export async function sharingSingleContent(studio: Locator) {
  await sharingStep(studio, "share");
  await studio.getByRole("radio", { name: /^(This zikr|هذا الذكر)$/u }).check();
  await sharingContent(studio);
}

/** Inspect the exact optional caption without changing the image workflow. */
export async function sharingCaption(studio: Locator) {
  await sharingStep(studio, "share");
  const toggle = studio.getByRole("switch", { name: /^(Include text with image|إرفاق نص مع الصورة)$/u });
  if ((await toggle.getAttribute("aria-checked")) !== "true") await toggle.click();
  return studio.getByRole("textbox", { name: /^(Caption preview|معاينة النص المرفق)$/u });
}
export async function sharingReadingLink(studio: Locator) {
  await sharingStep(studio, "share");
  const button = studio.getByRole("button", { name: /^(Copy reading link|نسخ رابط القراءة)$/u });
  await expect(button).toBeVisible();
  return (await button.getAttribute("title"))!;
}

export async function sharingScope(studio: Locator, value: "current" | "selected" | "all") {
  const custom = studio.getByRole("radio", { name: /^(Custom design|تصميم مخصص)$/u });
  if ((await custom.count()) && !(await custom.isChecked())) {
    await custom.check();
    await expect(studio.locator(".sharing-collection")).not.toHaveAttribute("data-curated", "true");
  }
  const labels = {
    current: /^(This card|هذه البطاقة)$/u,
    selected: /^(Selected cards|بطاقات مختارة)$/u,
    all: /^(All cards|كل البطاقات)$/u,
  };
  const radio = studio.getByRole("radio", { name: labels[value] });
  if (!(await radio.isVisible())) {
    await sharingStep(studio, "share");
    await studio.getByTestId("sharing-select-cards").click();
  }
  await radio.check();
  if (value !== "selected") {
    await sharingStep(studio, "share");
  }
}
