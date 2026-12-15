import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorshipSupplicationSection, type WorshipAudioControlsState } from "./WorshipSupplicationCard";
import { curriculum } from "../learning/worshipCurriculum";
import { worshipT } from "../i18n/worship";
import { PLAYBACK_RATES } from "../audio/playbackRates";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";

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

  it.each(["ar", "en"] as const)(
    "places shared playback speed choices inside the options popover in %s",
    (language) => {
      const card = curriculum.cards.find((item) => item.id === "quran-1")!;
      const setPlaybackRate = vi.fn();
      const audio: WorshipAudioControlsState = {
        activeClipId: card.audioClipId!,
        currentTime: 8,
        duration: 20,
        hasError: false,
        listen: vi.fn(),
        notice: null,
        pause: vi.fn(),
        playbackRate: 1.25,
        playing: true,
        paused: false,
        replay: vi.fn(),
        setPlaybackRate,
      };
      const { container } = render(
        <WorshipSupplicationSection cards={[card]} language={language} audio={audio} stepKey="prayer-reading" />,
      );
      expect(container.querySelector(".worship-audio-speed")).toBeNull();
      expect(container.querySelector(".worship-audio-active-speed")).toHaveTextContent(
        `${formatNumerals(1.25, language)}×`,
      );
      const optionsButton = screen.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true });
      fireEvent.click(optionsButton);
      const dialog = screen.getByRole("dialog", { name: t(language, "audioPlayer.options") });
      const speedPicker = within(dialog).getByRole("combobox", { name: worshipT(language, "audioSpeed") });
      fireEvent.click(speedPicker);
      expect(screen.getAllByRole("option")).toHaveLength(PLAYBACK_RATES.length);
      fireEvent.click(screen.getAllByRole("option")[PLAYBACK_RATES.length - 1]!);
      expect(setPlaybackRate).toHaveBeenCalledWith(PLAYBACK_RATES[PLAYBACK_RATES.length - 1]);
    },
  );
});
