import { expect, type Locator } from "@playwright/test";

// The dock follows short lessons and pins to the visible edge of longer ones.
export async function expectLessonDock(controls: Locator) {
  const layout = await controls.evaluate((el) => {
    const shell = el.closest(".worship-lesson-shell")!;
    const header = shell.querySelector(".worship-navigation")!.getBoundingClientRect();
    const frame = el.parentElement!.getBoundingClientRect();
    const dock = el.getBoundingClientRect();
    const bottom = Math.min(
      frame.bottom,
      shell.getBoundingClientRect().bottom - parseFloat(getComputedStyle(el).bottom),
    );
    return {
      position: getComputedStyle(el).position,
      error: Math.max(
        Math.abs(dock.left - header.left),
        Math.abs(dock.right - header.right),
        Math.abs(dock.left - frame.left),
        Math.abs(dock.right - frame.right),
        Math.abs(dock.bottom - bottom),
      ),
      clear: dock.top >= header.bottom,
      buttons: [...el.querySelectorAll("button")].map((button) => {
        const r = button.getBoundingClientRect();
        const face = button.querySelector(".worship-step-control-face")!.getBoundingClientRect();
        return {
          x: r.x,
          inset: r.y - dock.y,
          width: r.width,
          height: r.height,
          centered: Math.abs(face.y + face.height / 2 - r.y - r.height / 2) <= 1,
          contained: face.left >= r.left && face.right <= r.right,
          reachable:
            button.disabled || button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)),
        };
      }),
    };
  });
  expect(layout.position).toBe("sticky");
  expect(layout.error).toBeLessThanOrEqual(1);
  expect(layout.clear).toBe(true);
  expect(layout.buttons).toHaveLength(2);
  for (const button of layout.buttons) {
    expect(button.width).toBeGreaterThanOrEqual(44);
    expect(button.height).toBeGreaterThanOrEqual(44);
    expect(button.centered && button.contained && button.reachable, JSON.stringify(button)).toBe(true);
  }
  return layout.buttons;
}
