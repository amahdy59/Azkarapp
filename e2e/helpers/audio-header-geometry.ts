import { expect, type Locator } from "@playwright/test";

/** Check the whole header midpoint, rather than the gap left between buttons. */
export async function expectCenteredAudioHeader(player: Locator) {
  const header = player.locator(".audio-expanded-header");
  await expect(header.locator(".audio-header-reciter")).toBeVisible();
  const geometry = await header.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const center = bounds.x + bounds.width / 2;
    const names = Array.from(
      element.querySelectorAll(".audio-expanded-identity, .audio-track-title, .audio-header-reciter"),
    ).map((node) => {
      const box = node.getBoundingClientRect();
      return {
        offset: Math.abs(box.x + box.width / 2 - center),
        aligned: getComputedStyle(node).textAlign,
        box,
      };
    });
    const buttons = Array.from(element.querySelectorAll("button")).map((button) => {
      const box = button.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return {
        width: box.width,
        height: box.height,
        inside: box.left >= bounds.left - 1 && box.right <= bounds.right + 1,
        hit: hit === button || button.contains(hit),
        collision: names.some(
          ({ box: name }) =>
            box.left < name.right - 1 &&
            box.right > name.left + 1 &&
            box.top < name.bottom - 1 &&
            box.bottom > name.top + 1,
        ),
      };
    });
    return { names, buttons, overflow: element.scrollWidth - element.clientWidth };
  });
  expect(geometry.names).toHaveLength(3);
  for (const name of geometry.names) expect(name.offset).toBeLessThanOrEqual(1);
  for (const name of geometry.names.slice(1)) expect(name.aligned).toBe("center");
  for (const button of geometry.buttons) {
    expect(button.width).toBeGreaterThanOrEqual(44);
    expect(button.height).toBeGreaterThanOrEqual(44);
    expect(button.inside).toBe(true);
    expect(button.hit).toBe(true);
    expect(button.collision).toBe(false);
  }
  expect(geometry.overflow).toBeLessThanOrEqual(1);
  return geometry;
}
