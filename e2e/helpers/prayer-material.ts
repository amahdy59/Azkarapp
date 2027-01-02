import { expect, type Locator } from "@playwright/test";

export async function expectPrayerGlass(tile: Locator) {
  const expectedTint = await tile.evaluate((node) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor =
      node.getAttribute("data-prayer-state") === "next"
        ? "color-mix(in srgb, var(--overview-accent) 12%, var(--glass-card-tint))"
        : "var(--glass-card-tint)";
    node.append(probe);
    const tint = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return tint;
  });
  await expect(tile).toHaveClass(/hero-glass.*home-glass-surface/);
  await expect(tile).toHaveCSS("backdrop-filter", "blur(22px) saturate(1.35)");
  await expect(tile).toHaveCSS("background-color", expectedTint);
  await expect(tile).toHaveCSS("border-top-width", "0px");
}
