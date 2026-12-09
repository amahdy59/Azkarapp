import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorshipSupplicationSection, type WorshipAudioControlsState } from "./WorshipSupplicationCard";
import { curriculum } from "../learning/worshipCurriculum";
import { worshipT } from "../i18n/worship";

describe("paused learner recitations", () => {
  it.each(["ar", "en"] as const)("names Resume and keeps Replay available in %s", (language) => {
    const card = curriculum.cards.find((item) => item.id === "quran-1")!;
    const audio: WorshipAudioControlsState = {
      activeClipId: card.audioClipId!,
      currentTime: 8,
      duration: 20,
      hasError: false,
      listen: vi.fn(),
      notice: null,
      pause: vi.fn(),
      playbackRate: 1,
      playing: false,
      paused: true,
      replay: vi.fn(),
    };
    render(<WorshipSupplicationSection cards={[card]} language={language} audio={audio} stepKey="prayer-reading" />);
    fireEvent.click(screen.getByRole("button", { name: `${worshipT(language, "resume")}: ${card.title[language]}` }));
    expect(audio.listen).toHaveBeenCalledWith(card.audioClipId);
    expect(audio.pause).not.toHaveBeenCalled();
    expect(screen.getByText(/0?[:：][٠0]?[٨8]/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: worshipT(language, "audioReplay"), exact: true }));
    expect(audio.replay).toHaveBeenCalledOnce();
    expect(document.querySelector(".worship-supplication-arabic")?.textContent).toBe(card.arabic);
  });
});
