import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AudioSettingsPanel } from "./AudioSettingsPanel";

describe("AudioSettingsPanel", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("persists the preferred voice, speed, and navigation behavior without an active player", async () => {
    const user = userEvent.setup();
    const onPreferencesChange = vi.fn();
    render(
      <AudioSettingsPanel
        language="en"
        controller={null}
        onBack={() => undefined}
        onPreferencesChange={onPreferencesChange}
      />,
    );

    await user.click(screen.getByRole("combobox", { name: "Azkar and dua voice" }));
    await user.click(screen.getByRole("option", { name: "English Translation" }));
    fireEvent.click(screen.getByRole("button", { name: "1.25×" }));
    fireEvent.click(screen.getByRole("switch", { name: /Keep playing while I navigate/ }));

    expect(JSON.parse(window.localStorage.getItem("azkar.audio-preferences.v1") ?? "{}")).toMatchObject({
      duaVoiceId: "english-george",
      playbackRate: 1.25,
      continueOnNavigation: false,
    });
    expect(onPreferencesChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ duaVoiceId: "english-george", playbackRate: 1.25, continueOnNavigation: false }),
    );
  });

  it("disables unavailable reciters in the voice dropdown", async () => {
    const user = userEvent.setup();
    render(<AudioSettingsPanel language="en" controller={null} onBack={() => undefined} />);

    await user.click(screen.getByRole("combobox", { name: "Azkar and dua voice" }));
    expect(screen.getByRole("option", { name: "Muhammad Moataz" })).toHaveAttribute("data-disabled");
    expect(screen.getByRole("option", { name: "Muhammad Shari" })).toHaveAttribute("data-disabled");
    expect(screen.getByRole("option", { name: "Abdullah Muhammad" })).not.toHaveAttribute("data-disabled");
  });

  it("selects the additional voice explicitly, explains partial coverage and preserves the Quran preference", async () => {
    const user = userEvent.setup();
    render(<AudioSettingsPanel language="en" controller={null} onBack={() => undefined} />);
    expect(screen.getByRole("combobox", { name: "Azkar and dua voice" })).toHaveTextContent("Abdullah Muhammad");
    await user.click(screen.getByRole("combobox", { name: "Azkar and dua voice" }));
    await user.click(screen.getByRole("option", { name: "Muhammad Jumah" }));
    expect(screen.getByRole("status")).toHaveTextContent("where a matching recording is available");
    expect(JSON.parse(window.localStorage.getItem("azkar.audio-preferences.v1")!)).toMatchObject({
      duaVoiceId: "opendua-muhammad-jumah",
      quranReciterId: "alafasy",
    });
  });

  it("selects Hamad Al-Durailem explicitly, explains partial coverage and preserves the Quran preference", async () => {
    const user = userEvent.setup();
    render(<AudioSettingsPanel language="en" controller={null} onBack={() => undefined} />);
    await user.click(screen.getByRole("combobox", { name: "Azkar and dua voice" }));
    await user.click(screen.getByRole("option", { name: "Hamad Al-Durailem" }));
    expect(screen.getByRole("status")).toHaveTextContent("Hamad Al-Durailem is used where a matching recording");
    expect(JSON.parse(window.localStorage.getItem("azkar.audio-preferences.v1")!)).toMatchObject({
      duaVoiceId: "hamad-al-durailem",
      quranReciterId: "alafasy",
    });
  });

  it("uses the shared themed select instead of a browser-native dropdown", () => {
    const { container } = render(<AudioSettingsPanel language="en" controller={null} onBack={() => undefined} />);

    expect(screen.getByRole("heading", { name: "Audio & recitations" })).toBeInTheDocument();
    expect(screen.queryByTestId("settings-sub-downloads")).not.toBeInTheDocument();
    expect(container.querySelector("select")).not.toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Azkar and dua voice" })).toHaveAttribute(
      "data-slot",
      "select-trigger",
    );
  });
});
