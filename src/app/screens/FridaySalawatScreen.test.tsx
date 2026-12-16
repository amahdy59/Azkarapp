import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFridaySalawatProgress } from "../fridayProgress";
import { FridaySalawatScreen } from "./FridaySalawatScreen";

describe("FridaySalawatScreen", () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it("recovers a failed lazy audio load with one retry tap", async () => {
    const user = userEvent.setup();
    const requestAudioModule = vi.fn();
    const { rerender } = render(
      <FridaySalawatScreen language="en" direction="ltr" onBack={vi.fn()} requestAudioModule={requestAudioModule} />,
    );

    const listen = screen.getByTestId("salawat-audio-toggle");
    await user.click(listen);
    expect(requestAudioModule).toHaveBeenCalledOnce();
    rerender(
      <FridaySalawatScreen
        language="en"
        direction="ltr"
        onBack={vi.fn()}
        requestAudioModule={requestAudioModule}
        audioModuleError
      />,
    );
    expect(await screen.findByRole("button", { name: /try listening again/i })).not.toHaveAttribute(
      "aria-busy",
      "true",
    );
    await user.click(listen);
    expect(requestAudioModule).toHaveBeenCalledTimes(2);
  });

  it("counts across the devotional canvas, supports targets, and resets via the More Options menu", async () => {
    const user = userEvent.setup();
    render(<FridaySalawatScreen language="en" direction="ltr" onBack={() => undefined} />);

    expect(readFridaySalawatProgress()).toEqual({ count: 0, target: 100 });
    await user.click(screen.getByTestId("counter-target-filter"));
    await user.click(screen.getByRole("menuitemradio", { name: "10" }));
    const counter = screen.getByTestId("salawat-counter");
    expect(counter).toHaveAttribute("data-counter-shape", "rectangle");
    for (let count = 0; count < 10; count += 1) fireEvent.click(counter);

    expect(counter).toHaveAccessibleName("Completed 10 / 10");
    expect(readFridaySalawatProgress()).toEqual({ count: 10, target: 10 });
    expect(screen.getByRole("dialog", { name: "Goal Reached!" })).toBeInTheDocument();

    // Dismiss completion modal to access header
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Goal Reached!" })).not.toBeInTheDocument();

    // Open More Options Menu
    await user.click(screen.getByRole("button", { name: "More options" }));
    await user.click(screen.getByRole("menuitem", { name: "Reset counter" }));
    expect(readFridaySalawatProgress().count).toBe(10);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(readFridaySalawatProgress().count).toBe(10);
    await user.click(screen.getByRole("button", { name: "More options" }));
    await user.click(screen.getByRole("menuitem", { name: "Reset counter" }));
    await user.click(screen.getByRole("button", { name: "Reset counter" }));
    expect(readFridaySalawatProgress()).toEqual({ count: 0, target: 10 });
  });

  it("supports an arbitrary target without offering an open-ended Friday goal", async () => {
    const user = userEvent.setup();
    render(<FridaySalawatScreen language="en" direction="ltr" onBack={() => undefined} />);

    await user.click(screen.getByTestId("counter-target-filter"));
    expect(screen.queryByRole("menuitemradio", { name: "Open" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: "Custom" }));
    const input = screen.getByRole("spinbutton", { name: /^Target:?$/ });
    fireEvent.change(input, { target: { value: "250" } });
    fireEvent.click(screen.getByRole("button", { name: /Apply Target/i }));

    expect(readFridaySalawatProgress()).toEqual({ count: 0, target: 250 });
    expect(screen.getByTestId("salawat-counter")).toHaveAccessibleName(/0 \/ 250/);
  });

  it("opens both authentic hadith references from the benefits action above the counter", async () => {
    const user = userEvent.setup();
    render(<FridaySalawatScreen language="en" direction="ltr" onBack={() => undefined} />);

    await user.click(screen.getByRole("button", { name: "Authentic benefits" }));
    expect(screen.getByRole("link", { name: /Sahih Muslim 408/ })).toHaveAttribute(
      "href",
      "https://sunnah.com/muslim:408",
    );
    expect(screen.getByRole("link", { name: /Sunan Abi Dawud 1047/ })).toHaveAttribute(
      "href",
      "https://sunnah.com/abudawud:1047",
    );
  });

  it("counts from the devotional reader-card while protecting controls", async () => {
    const user = userEvent.setup();
    render(<FridaySalawatScreen language="en" direction="ltr" onBack={() => undefined} />);

    const card = screen.getByTestId("reader-card");
    const counter = screen.getByTestId("salawat-counter");
    fireEvent.click(card);
    expect(counter).toHaveAccessibleName(/1 \/ 100/);

    // Clicking target picker does not increment
    await user.click(screen.getByTestId("counter-target-filter"));
    expect(counter).toHaveAccessibleName(/1 \/ 100/);
  });

  it("follows the reader look and feel with Lightbulb benefit button, Uthmanic typography, and bilingual support", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<FridaySalawatScreen language="en" direction="ltr" onBack={() => undefined} />);

    // Benefit pill label
    const benefitButton = screen.getByRole("button", { name: "Authentic benefits" });
    expect(benefitButton).toBeInTheDocument();
    expect(benefitButton).toHaveTextContent("Benefit");

    // Arabic text is primary and styled with Uthmanic font
    const zikrText = screen.getByText("اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ");
    expect(zikrText).toHaveClass("zikr-text", "font-medium");
    expect(zikrText).toHaveStyle({ fontFamily: "var(--font-zikr)" });

    // English transliteration is rendered below it
    expect(screen.getByText("Allahumma salli wa sallim ‘ala Nabiyyina Muhammad")).toBeInTheDocument();

    // Modal has Lightbulb icon
    await user.click(benefitButton);
    expect(screen.getByRole("dialog", { name: "Authentic benefits" })).toBeInTheDocument();

    unmount();

    // Arabic mode
    render(<FridaySalawatScreen language="ar" direction="rtl" onBack={() => undefined} />);
    const arBenefitBtn = screen.getByRole("button", { name: "فضائل ثابتة بأحاديث صحيحة" });
    expect(arBenefitBtn).toHaveTextContent("الفائدة");
    expect(screen.getByText("اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ")).toBeInTheDocument();
  });

  it("prevents counting beyond specified target, shows completion modal, and supports continuing with a higher target", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<FridaySalawatScreen language="en" direction="ltr" onBack={onBack} />);

    await user.click(screen.getByTestId("counter-target-filter"));
    await user.click(screen.getByRole("menuitemradio", { name: "10" }));
    const counter = screen.getByTestId("salawat-counter");
    const card = screen.getByTestId("reader-card");

    for (let count = 0; count < 10; count += 1) fireEvent.click(counter);

    // Modal is now open
    expect(screen.getByRole("dialog", { name: "Goal Reached!" })).toBeInTheDocument();
    expect(screen.getByTestId("salawat-continue-streak-btn")).toBeInTheDocument();
    expect(screen.getByTestId("salawat-new-round-btn")).toBeInTheDocument();
    expect(screen.getByTestId("salawat-return-btn")).toBeInTheDocument();

    // Close modal via Escape
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Goal Reached!" })).not.toBeInTheDocument();

    // Tapping canvas or counter does NOT increment beyond 10; it reopens completion modal
    fireEvent.click(card);
    expect(readFridaySalawatProgress()).toEqual({ count: 10, target: 10 });
    expect(screen.getByRole("dialog", { name: "Goal Reached!" })).toBeInTheDocument();

    // Clicking 'Increase target to 33 & continue'
    await user.click(screen.getByTestId("salawat-continue-streak-btn"));
    expect(screen.queryByRole("dialog", { name: "Goal Reached!" })).not.toBeInTheDocument();
    expect(readFridaySalawatProgress()).toEqual({ count: 10, target: 33 });

    // Now user can continue counting beyond 10 towards 33
    fireEvent.click(card);
    expect(readFridaySalawatProgress()).toEqual({ count: 11, target: 33 });
  });

  it("supports starting a new round and returning via completion modal", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<FridaySalawatScreen language="en" direction="ltr" onBack={onBack} />);

    await user.click(screen.getByTestId("counter-target-filter"));
    await user.click(screen.getByRole("menuitemradio", { name: "10" }));
    const counter = screen.getByTestId("salawat-counter");

    for (let count = 0; count < 10; count += 1) fireEvent.click(counter);
    expect(screen.getByRole("dialog", { name: "Goal Reached!" })).toBeInTheDocument();

    // Start new round
    await user.click(screen.getByTestId("salawat-new-round-btn"));
    expect(readFridaySalawatProgress()).toEqual({ count: 0, target: 10 });
    expect(screen.queryByRole("dialog", { name: "Goal Reached!" })).not.toBeInTheDocument();
    await user.click(screen.getByTestId("counter-target-filter"));
    await user.click(screen.getByRole("menuitemradio", { name: "33" }));
    expect(screen.getByText("Round 2 • Friday Total: 10")).toBeInTheDocument();
    await user.click(screen.getByTestId("counter-target-filter"));
    await user.click(screen.getByRole("menuitemradio", { name: "10" }));

    // Reach 10 again for round 2
    for (let count = 0; count < 10; count += 1) fireEvent.click(counter);
    expect(screen.getByRole("dialog", { name: "Goal Reached!" })).toBeInTheDocument();
    expect(screen.getByText("Round 2 completed")).toBeInTheDocument();

    // Click Return
    await user.click(screen.getByTestId("salawat-return-btn"));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("supports switching to As-Salat Al-Ibrahimiyyah formula", async () => {
    const user = userEvent.setup();
    render(<FridaySalawatScreen language="ar" direction="rtl" onBack={vi.fn()} />);

    const formulaPicker = screen.getByTestId("salawat-formula-filter");
    expect(formulaPicker).toBeInTheDocument();
    await user.click(formulaPicker);

    const ibrahimiyyahOption = screen.getByTestId("salawat-formula-option-salawat_ibrahimiyyah");
    await user.click(ibrahimiyyahOption);

    expect(
      screen.getByText(/اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ/),
    ).toBeInTheDocument();
  });

  it("opens share modal when share button is tapped", async () => {
    await import("../components/CollectionShareModal");
    const user = userEvent.setup();
    render(<FridaySalawatScreen language="ar" direction="rtl" onBack={vi.fn()} />);

    const shareButton = screen.getByTestId("counter-share-button");
    expect(shareButton).toBeInTheDocument();
    await user.click(shareButton);

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("exposes the Aa typography menu to adjust text size", async () => {
    const user = userEvent.setup();
    const onTextSizeChange = vi.fn();
    render(
      <FridaySalawatScreen
        language="ar"
        direction="rtl"
        onBack={vi.fn()}
        textSize="medium"
        onTextSizeChange={onTextSizeChange}
      />,
    );

    const typographyButton = screen.getByTestId("salawat-settings-button");
    expect(typographyButton).toBeInTheDocument();
    await user.click(typographyButton);

    const largeOption = screen.getByTestId("salawat-display-text-size-large");
    await user.click(largeOption);
    expect(onTextSizeChange).toHaveBeenCalledWith("large");
  });

  it("plays reviewed audio for salawat_short and salawat_ibrahimiyyah and hides audio for salawat_tashahhud", async () => {
    const user = userEvent.setup();
    const startPlan = vi.fn(() => true);
    const pause = vi.fn();
    const controller = {
      state: {
        status: "idle" as const,
        plan: null,
        entryIndex: 0,
        repetition: 1,
        segmentIndex: 0,
        currentVoiceId: null,
        currentTime: 0,
        duration: 0,
        buffered: 0,
        playbackRate: 1,
        error: null,
        completionSequence: 0,
      },
      preferences: {
        quranReciterId: "alafasy",
        duaVoiceId: "hamad-al-durailem",
        playbackRate: 1,
        volume: 1,
        muted: false,
        continueOnNavigation: false,
        autoAdvance: true,
      },
      autoAdvance: true,
      sleepTimerRemainingMs: null,
      canResumeListening: false,
      startPlan,
      play: vi.fn(),
      pause,
      resume: vi.fn(),
      stop: vi.fn(),
      nextEntry: vi.fn(),
      previousEntry: vi.fn(),
      selectEntry: vi.fn(),
      replay: vi.fn(),
      seek: vi.fn(),
      jumpBy: vi.fn(),
      setPlaybackRate: vi.fn(),
      setVolume: vi.fn(),
      setMuted: vi.fn(),
      switchVoice: vi.fn(),
      setSleepTimer: vi.fn(),
      setAutoAdvance: vi.fn(),
      resumeLastSession: vi.fn(async () => false),
      forgetLastSession: vi.fn(),
      setPreferredQuranReciter: vi.fn(),
      setPreferredDuaVoice: vi.fn(),
      setContinueOnNavigation: vi.fn(),
      setPlaybackMode: vi.fn(),
    };

    const { rerender } = render(
      <FridaySalawatScreen language="en" direction="ltr" onBack={vi.fn()} audioController={controller} />,
    );

    await user.click(screen.getByTestId("salawat-audio-toggle"));
    await vi.waitFor(() => expect(startPlan).toHaveBeenCalledOnce(), { timeout: 10_000 });
    const shortPlan = (startPlan.mock.calls as unknown[][])[0]![0] as NonNullable<typeof controller.state.plan>;
    expect(shortPlan.context.purpose).toBe("learning");
    expect(shortPlan.context.subCategory).toBe("friday_salawat");
    expect(shortPlan.entries[0]?.audioAssetId).toBe("m-hm-98");

    controller.state = { ...controller.state, status: "playing" as const, plan: shortPlan } as never;
    rerender(<FridaySalawatScreen language="en" direction="ltr" onBack={vi.fn()} audioController={controller} />);

    await user.click(screen.getByTestId("salawat-formula-filter"));
    await user.click(screen.getByTestId("salawat-formula-option-salawat_ibrahimiyyah"));
    expect(pause).toHaveBeenCalledOnce();

    await user.click(screen.getByTestId("salawat-audio-toggle"));
    await vi.waitFor(() => expect(startPlan).toHaveBeenCalledTimes(2), { timeout: 10_000 });
    const ibrahimiyyahPlan = (startPlan.mock.calls as unknown[][])[1]![0] as NonNullable<typeof controller.state.plan>;
    expect(ibrahimiyyahPlan.entries[0]?.audioAssetId).toBe("salawat-ibrahimiyyah");

    await user.click(screen.getByTestId("salawat-formula-filter"));
    await user.click(screen.getByTestId("salawat-formula-option-salawat_tashahhud"));
    expect(screen.queryByTestId("salawat-audio-toggle")).not.toBeInTheDocument();
  });
});
