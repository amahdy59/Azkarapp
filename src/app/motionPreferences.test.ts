import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollBehavior, shouldReduceMotion, vibrateIfEnabled } from "./motionPreferences";

/** Stub `matchMedia` so the OS-level reduced-motion answer is controllable. */
function stubPrefersReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches, media: query }));
}

afterEach(() => {
  document.documentElement.classList.remove("reduce-motion");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("shouldReduceMotion", () => {
  it("honours the in-app setting even when the OS does not ask for it", () => {
    stubPrefersReducedMotion(false);
    expect(shouldReduceMotion(true)).toBe(true);
  });

  it("honours the OS query even when the in-app setting is off", () => {
    stubPrefersReducedMotion(true);
    expect(shouldReduceMotion(false)).toBe(true);
  });

  it("allows motion only when neither source asks to reduce it", () => {
    stubPrefersReducedMotion(false);
    expect(shouldReduceMotion(false)).toBe(false);
  });

  it("honours the root .reduce-motion class when called without a prop override", () => {
    stubPrefersReducedMotion(false);
    document.documentElement.classList.add("reduce-motion");
    expect(shouldReduceMotion()).toBe(true);
    expect(scrollBehavior()).toBe("auto");
  });
});

describe("vibrateIfEnabled", () => {
  it("vibrates when haptics are enabled", () => {
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    vibrateIfEnabled(true, 8);
    expect(vibrate).toHaveBeenCalledWith(8);
  });

  it("stays silent when haptics are disabled", () => {
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    vibrateIfEnabled(false, [30, 50]);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("does not throw on platforms without the Vibration API", () => {
    vi.stubGlobal("navigator", {});
    expect(() => vibrateIfEnabled(true, 8)).not.toThrow();
  });
});

describe("scrollBehavior", () => {
  it("jumps instantly under reduced motion", () => {
    stubPrefersReducedMotion(false);
    expect(scrollBehavior(true)).toBe("auto");
  });

  it("scrolls smoothly otherwise", () => {
    stubPrefersReducedMotion(false);
    expect(scrollBehavior(false)).toBe("smooth");
  });
});

describe("Phase 2 reduced-motion and overlay ownership contracts", () => {
  it("gives OS prefers-reduced-motion the same button press opacity feedback as .reduce-motion", () => {
    const surfaces = fs.readFileSync(path.resolve(__dirname, "../styles/theme/surfaces.css"), "utf8");
    const mediaBlock = surfaces.slice(surfaces.lastIndexOf("@media (prefers-reduced-motion: reduce)"));
    expect(mediaBlock).toContain(".interactive-elem");
    expect(mediaBlock).toContain("var(--motion-duration-press)");
    expect(mediaBlock).toContain("transform: none !important;");
  });

  it("keeps [data-overlay-surface] and [data-overlay-scrim] free of competing tw-animate-css classes", () => {
    const overlayFiles = [
      "components/ResponsiveSheet.tsx",
      "components/ui/alert-dialog.tsx",
      "components/ui/dropdown-menu.tsx",
      "components/ui/select.tsx",
      "components/ui/drawer.tsx",
      "components/MushafNavigationModal.tsx",
    ];
    for (const rel of overlayFiles) {
      const source = fs.readFileSync(path.resolve(__dirname, rel), "utf8");
      expect(source).not.toMatch(/animate-in|animate-out|fade-in-0|zoom-in-95|zoom-out-95/);
    }
  });
});
