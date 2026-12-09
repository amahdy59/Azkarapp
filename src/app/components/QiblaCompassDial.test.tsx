import fs from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QiblaCompassDial } from "./QiblaCompassDial";

describe("QiblaCompassDial and tokenized Phase 3 motion", () => {
  it("tokenizes the alignment halo via CSS and honours root .reduce-motion", () => {
    const { container, rerender } = render(
      <QiblaCompassDial rotation={0} northRotation={0} reduceMotion={false} language="en" aligned live />,
    );
    const halo = container.querySelector(".qibla-kaaba-halo")!;
    expect(halo).toBeInTheDocument();
    expect(halo).not.toHaveAttribute("data-reduce-motion");
    expect(halo.getAttribute("style")).not.toContain("220ms cubic-bezier");

    document.documentElement.classList.add("reduce-motion");
    try {
      rerender(<QiblaCompassDial rotation={0} northRotation={0} reduceMotion={false} language="en" aligned live />);
      expect(container.querySelector(".qibla-kaaba-halo")).toHaveAttribute("data-reduce-motion", "true");
    } finally {
      document.documentElement.classList.remove("reduce-motion");
    }
  });

  it("uses calm nav settling for .nav-active-cue instead of favorite-pop and retains Glass VT opt-out", () => {
    const motionCss = fs.readFileSync(path.resolve(__dirname, "../../styles/theme/motion.css"), "utf8");
    expect(motionCss).toContain("nav-cue-settle");
    const cueMatch = /\.nav-active-cue\s*\{[^}]*\}/.exec(motionCss);
    expect(cueMatch?.[0]).not.toContain("favorite-pop");

    const materialsCss = fs.readFileSync(path.resolve(__dirname, "../../styles/theme/materials.css"), "utf8");
    expect(materialsCss).toContain("view-transition-name: none");
  });
});
