import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MushafDailyProgress } from "./MushafDailyProgress";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import { t } from "../i18n";

describe("Mushaf daily progress", () => {
  it("draws bounded empty, partial and complete rings while preserving plan access", () => {
    const open = () => {
      opened += 1;
    };
    let opened = 0;
    const { container, rerender } = render(
      <MushafDailyProgress language="en" read={0} goal={4} complete={false} compact onOpenPlan={open} />,
    );
    const offset = () => container.querySelector(".mushaf-goal-ring-fill")?.getAttribute("stroke-dashoffset");
    expect(offset()).toBe("100");
    fireEvent.click(screen.getByRole("button"));
    expect(opened).toBe(1);
    rerender(<MushafDailyProgress language="en" read={2} goal={4} complete={false} compact />);
    expect(offset()).toBe("50");
    rerender(<MushafDailyProgress language="en" read={6} goal={4} complete compact />);
    expect(offset()).toBe("0");
    expect(screen.getAllByRole("progressbar")).toHaveLength(1);
  });
  it.each(["ar", "en"] as const)("shows one accessible value with compact footer presentation in %s", (language) => {
    const { container } = render(
      <MushafDailyProgress language={language} read={2} goal={4} complete={false} compact />,
    );
    expect(screen.getAllByRole("progressbar")).toHaveLength(1);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    expect(container.querySelector(".mushaf-daily-progress-ring")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector('[data-compact="true"]')).toHaveStyle({ "--mushaf-goal-percent": "50%" });
  });
  it.each(["ar", "en"] as const)("preserves daily meaning and exact values in %s across updates", (language) => {
    const { container, rerender } = render(
      <MushafDailyProgress language={language} read={0} goal={4} complete={false} />,
    );
    const bar = screen.getByRole("progressbar", { name: readerOptionsText(language, "dailyProgress") });
    expect(bar).toHaveAttribute("dir", language === "ar" ? "rtl" : "ltr");
    expect(bar).toHaveAttribute("aria-valuenow", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "4");
    expect(bar).toHaveStyle({ height: "3px" });
    expect(container.querySelector('[data-slot="progress-fill"]')).toHaveStyle({ "--progress-ratio": "0" });
    rerender(<MushafDailyProgress language={language} read={2} goal={4} complete={false} />);
    expect(screen.getAllByRole("progressbar")).toHaveLength(1);
    expect(bar).toHaveAttribute("aria-valuenow", "2");
    expect(container.querySelector('[data-slot="progress-fill"]')).toHaveStyle({ "--progress-ratio": "0.5" });
    expect(screen.getByRole("status")).toHaveTextContent(readerOptionsText(language, "dailyProgress"));
    expect(container.querySelector(".mushaf-daily-progress-summary bdi")).toHaveAttribute("dir", "ltr");
    rerender(<MushafDailyProgress language={language} read={4} goal={4} complete />);
    expect(bar.getAttribute("aria-valuetext")).toContain(t(language, "mushaf.wirdCompleteShort"));
    expect(container.querySelector(".mushaf-daily-progress-summary svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector('[data-slot="progress-fill"]')).toHaveStyle({ "--progress-ratio": "1" });
    rerender(<MushafDailyProgress language={language} read={0} goal={0} complete={false} />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(container).toBeEmptyDOMElement();
  });
});
