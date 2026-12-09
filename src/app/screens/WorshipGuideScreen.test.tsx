import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorshipGuideScreen, type WorshipGuideProps } from "./WorshipGuideScreen";
import { readLearningState } from "../learning/learningState";
import { worshipT } from "../i18n/worship";

beforeEach(() => localStorage.clear());

describe("basic guide closing recovery", () => {
  it.each([
    { guide: "wudu", stageId: "w13", language: "ar", direction: "rtl" },
    { guide: "wudu", stageId: "w13", language: "en", direction: "ltr" },
    { guide: "prayer", stageId: "p18", language: "ar", direction: "rtl" },
    { guide: "prayer", stageId: "p18", language: "en", direction: "ltr" },
  ] as const)("keeps focus and saved identity after the final $guide action in $language", (config) => {
    const props: WorshipGuideProps = { ...config, reduceMotion: true, onStageChange: vi.fn(), onBack: vi.fn() };
    render(<WorshipGuideScreen {...props} />);
    const action = screen.getByRole("button", { name: worshipT(config.language, "end"), exact: true });
    expect(action).toHaveTextContent(worshipT(config.language, "review"));
    action.focus();
    fireEvent.click(action);
    const modes = document.querySelector(".worship-tabs") as HTMLElement;
    const review = within(modes).getByRole("button", { name: worshipT(config.language, "review"), exact: true });
    expect(review).toHaveFocus();
    expect(review).toHaveAttribute("aria-current", "page");
    expect(document.querySelector(".worship-step-list")).toBeVisible();
    expect(document.querySelector(".worship-step-controls")).toBeNull();
    expect(readLearningState()[`guide-${config.guide}`]?.position?.unitId).toBe(config.stageId);
    expect(props.onStageChange).not.toHaveBeenCalled();
  });
});
