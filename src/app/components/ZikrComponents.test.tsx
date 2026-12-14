import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ZikrCounterSurface } from "./ZikrComponents";
import { MasbahaBeads } from "./MasbahaArtwork";

describe("ZikrCounterSurface", () => {
  it.each([1, 20, 33, 34, 100, 101, 1000])("keeps all beads inside the counter for goal %s", (total) => {
    const { container } = render(<MasbahaBeads count={0} total={total} />);
    const half =
      parseFloat(container.querySelector<HTMLElement>(".masbaha-beads")!.style.getPropertyValue("--bead-size")) / 2;
    for (const bead of container.querySelectorAll<HTMLElement>(".masbaha-bead")) {
      for (const axis of ["--bead-x", "--bead-y"]) {
        const center = parseFloat(bead.style.getPropertyValue(axis));
        expect(center - half).toBeGreaterThanOrEqual(1);
        expect(center + half).toBeLessThanOrEqual(99);
      }
    }
  });
  it("fills fractional beads, reverses undo and suppresses reduced-motion feedback", () => {
    const { container, rerender } = render(<MasbahaBeads count={1} total={1000} tapSequence={1} />);
    const bead = () => container.querySelector<HTMLElement>(".masbaha-bead")!;
    expect(parseFloat(bead().style.getPropertyValue("--bead-fill"))).toBeCloseTo(2);
    expect(container.querySelectorAll(".masbaha-bead-glint")).toHaveLength(1);
    rerender(<MasbahaBeads count={2} total={1000} tapSequence={2} />);
    expect(parseFloat(bead().style.getPropertyValue("--bead-fill"))).toBeCloseTo(4);
    rerender(<MasbahaBeads count={1} total={1000} tapSequence={2} calm />);
    expect(parseFloat(bead().style.getPropertyValue("--bead-fill"))).toBeCloseTo(2);
    expect(container.querySelector(".masbaha-bead-glint")).toBeNull();
    rerender(<MasbahaBeads count={0} total={1000} />);
    expect(bead().style.getPropertyValue("--bead-fill")).toBe("0%");
  });
  it("adapts bead density to the selected goal through counting, undo, reset and completion", () => {
    const onTap = vi.fn();
    const face = (count: number, total = 100) => (
      <ZikrCounterSurface
        presentation="masbaha"
        masbahaProgress="beads"
        count={count}
        total={total}
        onTap={onTap}
        language="en"
      />
    );
    const { container, rerender } = render(face(0));
    expect(container.querySelectorAll(".masbaha-bead")).toHaveLength(25);
    expect(container.querySelector(".masbaha-beads")).toHaveAttribute("aria-hidden", "true");
    for (const [count, total, filled, current] of [
      [30, 100, 7, 1],
      [29, 100, 7, 1],
      [4, 10, 4, 0],
      [10, 33, 10, 0],
      [33, 100, 8, 1],
      [100, 1000, 2, 0],
      [125, 1000, 2, 1],
      [500, 1000, 10, 0],
      [1000, 1000, 20, 0],
      [100, 100, 25, 0],
      [0, 100, 0, 0],
    ]) {
      rerender(face(count!, total!));
      expect(container.querySelectorAll('.masbaha-bead[data-state="filled"]')).toHaveLength(filled!);
      expect(container.querySelectorAll('.masbaha-bead[data-state="current"]')).toHaveLength(current!);
      expect(screen.getByRole("button")).toHaveAccessibleName(expect.stringContaining(`${count} / ${total}`));
    }
    rerender(face(125, 1000));
    expect(container.querySelector('.masbaha-bead[data-state="current"]')).toHaveStyle("--bead-fill: 50%");
    fireEvent.click(screen.getByRole("button"));
    expect(onTap).toHaveBeenCalledOnce();
  });
  it.each(["ar", "en"] as const)(
    "keeps the temporary %s pill a single named action with decorative progress",
    (language) => {
      const onTap = vi.fn();
      const { container, rerender } = render(
        <ZikrCounterSurface presentation="temporary" count={7} total={10} onTap={onTap} language={language} />,
      );
      const counter = screen.getByRole("button");
      expect(counter).toHaveAttribute("data-counter-shape", "pill");
      expect(container.querySelector(".temporary-counter-label")).toHaveTextContent(
        language === "ar" ? "تكرار" : "Count",
      );
      expect(container.querySelector(".temporary-counter-icon")).toHaveAttribute("aria-hidden", "true");
      expect(container.querySelector(".counter-outline-progress")).toHaveAttribute("aria-hidden", "true");
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
      fireEvent.click(counter);
      expect(onTap).toHaveBeenCalledOnce();
      rerender(
        <ZikrCounterSurface
          presentation="temporary"
          count={10}
          total={10}
          complete
          onTap={onTap}
          language={language}
        />,
      );
      fireEvent.click(counter);
      expect(onTap).toHaveBeenCalledOnce();
      expect(counter).toHaveAttribute("aria-disabled", "true");
    },
  );
  it("retains focus on completion without counting again", () => {
    const onTap = vi.fn();
    const { rerender } = render(<ZikrCounterSurface count={0} total={1} onTap={onTap} language="en" />);
    const button = screen.getByRole("button");
    button.focus();
    rerender(<ZikrCounterSurface count={1} total={1} complete onTap={onTap} language="en" />);
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toHaveAttribute("disabled");
    fireEvent.click(button);
    fireEvent.keyDown(button, { key: " " });
    expect(onTap).not.toHaveBeenCalled();
  });
  it.each(["ar", "en"] as const)("keeps the current-to-target tally in %s reading order", (language) => {
    const { container } = render(
      <ZikrCounterSurface count={12} total={100} onTap={() => undefined} language={language} />,
    );
    const tally = container.querySelector("p")!;
    expect(tally).toHaveAttribute("dir", language === "ar" ? "rtl" : "ltr");
    const numbers = tally.querySelectorAll("bdi");
    expect(numbers[0]).toHaveTextContent(language === "ar" ? "١٢" : "12");
    expect(numbers[1]).toHaveTextContent(language === "ar" ? "١٠٠" : "100");
    for (const number of numbers) expect(number).toHaveAttribute("dir", "ltr");
    expect(screen.getByRole("button")).toHaveAccessibleName(language === "ar" ? /١٢ \/ ١٠٠$/ : /12 \/ 100$/);
  });

  it("uses a clipped internal fill that follows the counter progress", () => {
    const { container, rerender } = render(
      <ZikrCounterSurface count={0} total={20} onTap={() => undefined} language="en" />,
    );

    let fill = container.querySelector<HTMLElement>(".counter-progress-fill");
    expect(fill).toHaveStyle({ borderInlineEndWidth: "0" });
    expect(fill?.style.getPropertyValue("--progress-ratio")).toBe("0");
    expect(container.querySelector("svg")).toBeNull();

    rerender(<ZikrCounterSurface count={5} total={20} onTap={() => undefined} language="en" />);
    fill = container.querySelector<HTMLElement>(".counter-progress-fill");
    expect(fill).toHaveStyle({ borderInlineEndWidth: "2px" });
    expect(fill?.style.getPropertyValue("--progress-ratio")).toBe("0.25");

    rerender(<ZikrCounterSurface count={20} total={20} complete onTap={() => undefined} language="en" />);
    expect(
      container.querySelector<HTMLElement>(".counter-progress-fill")?.style.getPropertyValue("--progress-ratio"),
    ).toBe("1");
    expect(screen.getByRole("button")).toHaveClass("is-complete");

    rerender(<ZikrCounterSurface count={0} total={20} onTap={() => undefined} language="en" />);
    expect(
      container.querySelector<HTMLElement>(".counter-progress-fill")?.style.getPropertyValue("--progress-ratio"),
    ).toBe("0");
    expect(screen.getByRole("button")).not.toHaveClass("is-complete");
  });

  it("keeps a short action face and the full counting instruction as its accessible name", () => {
    render(
      <ZikrCounterSurface
        count={0}
        total={1}
        onTap={() => undefined}
        language="en"
        actionLabel="Finish"
        instructionText="Tap the dhikr or counter to count"
      />,
    );
    expect(screen.getByRole("button")).toHaveAccessibleName("Tap the dhikr or counter to count 0 / 1");
    expect(screen.getByText("Finish")).toHaveClass("counter-action-label");
  });

  it("applies pressed feedback on pointer down without rendering tap ripples", () => {
    const onTap = vi.fn();
    const { container } = render(
      <ZikrCounterSurface count={0} total={33} onTap={onTap} language="en" testId="shared-counter" />,
    );
    const counter = screen.getByTestId("shared-counter");

    fireEvent.pointerDown(counter, { clientX: 40, clientY: 55 });
    expect(counter).toHaveClass("is-pressed");
    expect(container.querySelector(".tap-ripple")).toBeNull();

    fireEvent.pointerUp(counter);
    expect(counter).not.toHaveClass("is-pressed");

    fireEvent.click(counter);
    expect(onTap).toHaveBeenCalledOnce();
  });

  it.each(["Enter", " "])("confirms a deliberate %s press once and releases on keyup or blur", (key) => {
    const onTap = vi.fn();
    const { rerender } = render(<ZikrCounterSurface count={0} total={33} onTap={onTap} language="en" />);
    const counter = screen.getByRole("button");
    fireEvent.keyDown(counter, { key });
    expect(counter).toHaveClass("is-pressed");
    fireEvent.keyDown(counter, { key, repeat: true });
    expect(onTap).toHaveBeenCalledOnce();
    fireEvent.keyUp(counter, { key });
    expect(counter).not.toHaveClass("is-pressed");
    fireEvent.keyDown(counter, { key });
    fireEvent.blur(counter);
    expect(counter).not.toHaveClass("is-pressed");
    rerender(<ZikrCounterSurface count={2} total={33} onTap={onTap} language="en" reduceMotion />);
    fireEvent.keyDown(counter, { key });
    expect(counter).not.toHaveClass("is-pressed");
    expect(onTap).toHaveBeenCalledTimes(3);
  });

  it("reads the current OS motion preference at activation without waiting for a rerender", () => {
    const media = vi.fn().mockReturnValue({ matches: false } as MediaQueryList);
    vi.stubGlobal("matchMedia", media);
    try {
      render(<ZikrCounterSurface count={0} total={33} onTap={() => undefined} language="en" />);
      const counter = screen.getByRole("button");
      fireEvent.keyDown(counter, { key: "Enter" });
      expect(counter).toHaveClass("is-pressed");
      fireEvent.keyUp(counter, { key: "Enter" });
      media.mockReturnValue({ matches: true } as MediaQueryList);
      fireEvent.keyDown(counter, { key: "Enter" });
      expect(counter).not.toHaveClass("is-pressed");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("renders one accurate progress ring, natural target copy, and finite tap feedback", () => {
    const { container, rerender } = render(
      <ZikrCounterSurface presentation="masbaha" count={27} total={100} onTap={() => undefined} language="en" />,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveClass("masbaha-counter");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(container.querySelector(".masbaha-ring-track")).not.toBeNull();
    expect(container.querySelectorAll(".masbaha-ring-guide")).toHaveLength(0);
    expect(container.querySelector(".masbaha-ring-arm")).toBeNull();
    expect(container.querySelector(".masbaha-ring-endpoint")).toHaveStyle({ opacity: "1" });
    const arc = container.querySelector(".masbaha-ring-progress")!;
    expect(Number(arc.getAttribute("stroke-dashoffset")) / Number(arc.getAttribute("stroke-dasharray"))).toBeCloseTo(
      0.73,
    );
    expect(container.querySelector(".masbaha-ring-pulse")).toBeNull();
    const ringValue = container.querySelector(".masbaha-ring-value")!;
    expect(ringValue.querySelectorAll("span")).toHaveLength(1);
    expect(ringValue.querySelector(".masbaha-ring-target")).toHaveTextContent("of 100");
    expect(ringValue.querySelector(".masbaha-ring-check")).toBeNull();

    // Incrementing triggers a single finite pulse ring.
    rerender(
      <ZikrCounterSurface presentation="masbaha" count={28} total={100} onTap={() => undefined} language="en" />,
    );
    expect(container.querySelectorAll(".masbaha-ring-pulse")).toHaveLength(1);

    // Reducing motion or undoing does not emit a new tap pulse.
    rerender(
      <ZikrCounterSurface
        presentation="masbaha"
        count={27}
        total={100}
        onTap={() => undefined}
        language="en"
        reduceMotion={false}
      />,
    );
    expect(container.querySelectorAll(".masbaha-ring-pulse")).toHaveLength(1);

    // Completion hides the progress beacon and shows an inline check badge inside the ring.
    rerender(
      <ZikrCounterSurface
        presentation="masbaha"
        count={100}
        total={100}
        complete
        onTap={() => undefined}
        language="ar"
        reduceMotion
      />,
    );
    expect(container.querySelector(".masbaha-ring-pulse")).toBeNull();
    expect(container.querySelector(".masbaha-ring-endpoint")).toHaveStyle({ opacity: "0" });
    expect(container.querySelector(".masbaha-ring-check")).not.toBeNull();
    expect(container.querySelector(".masbaha-ring-value")?.querySelectorAll("span")).toHaveLength(1);
    expect(container.querySelector(".masbaha-ring-target")).toHaveTextContent("من ١٠٠");
  });

  it("synchronizes the endpoint transition, stabilizes tabular numerals, and preserves counter node identity across taps", () => {
    const { container, rerender } = render(
      <ZikrCounterSurface presentation="masbaha" count={10} total={33} onTap={() => undefined} language="en" />,
    );
    const endpoint = container.querySelector<HTMLElement>(".masbaha-ring-endpoint")!;
    expect(endpoint.style.transition).toContain("180ms cubic-bezier(0.22, 1, 0.36, 1)");
    const masbahaNumeral = container.querySelector<HTMLElement>(".masbaha-ring-value .counter-number")!;
    expect(masbahaNumeral.style.fontVariantNumeric).toContain("tabular-nums");

    rerender(
      <ZikrCounterSurface
        presentation="masbaha"
        count={10}
        total={33}
        onTap={() => undefined}
        language="en"
        reduceMotion
      />,
    );
    expect(container.querySelector<HTMLElement>(".masbaha-ring-endpoint")!.style.transition).toBe("none");

    const std = render(
      <ZikrCounterSurface presentation="standard" count={1} total={33} onTap={() => undefined} language="en" />,
    );
    const firstBdi = std.container.querySelector(".counter-number");
    std.rerender(
      <ZikrCounterSurface presentation="standard" count={2} total={33} onTap={() => undefined} language="en" />,
    );
    const secondBdi = std.container.querySelector(".counter-number");
    expect(secondBdi).toBe(firstBdi);
    expect(secondBdi).toHaveTextContent("2");
  });
});
