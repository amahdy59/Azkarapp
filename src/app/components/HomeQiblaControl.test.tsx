import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeQiblaControl } from "./HomeQiblaControl";

describe("HomeQiblaControl", () => {
  it.each([
    ["permissionRequired", "permissionRequired"],
    ["waiting", "waiting"],
    ["poor", "calibrate"],
    ["stale", "calibrate"],
    ["paused", "paused"],
    ["denied", "unavailable"],
    ["unsupported", "unavailable"],
    ["referenceUnavailable", "unavailable"],
  ] as const)("shows a non-directional dial for %s", (status, symbol) => {
    render(
      <HomeQiblaControl
        compact
        inline
        language="en"
        hasCoordinates
        active
        status={status}
        turn={30}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={vi.fn()}
        onOpenFullQibla={vi.fn()}
      />,
    );
    if (
      status === "permissionRequired" ||
      status === "denied" ||
      status === "unsupported" ||
      status === "referenceUnavailable"
    ) {
      expect(screen.getByTestId("home-qibla-kaaba-mark")).toBeInTheDocument();
    } else {
      expect(screen.getByTestId("home-qibla-mini-dial")).toHaveAttribute("data-dial-state", symbol);
    }
    expect(screen.queryByTestId("home-qibla-mini-needle")).toBeNull();
    if (
      status === "permissionRequired" ||
      status === "denied" ||
      status === "unsupported" ||
      status === "referenceUnavailable"
    )
      expect(screen.queryByTestId("home-qibla-state-symbol")).toBeNull();
    else expect(screen.getByTestId("home-qibla-state-symbol")).toBeInTheDocument();
  });

  it("keeps the phone compass dial uncluttered in guidance states and surfaces help in its tooltip", () => {
    const requestPermission = vi.fn();
    render(
      <HomeQiblaControl
        compact
        inline
        language="en"
        hasCoordinates
        active
        status="permissionRequired"
        turn={null}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={requestPermission}
        onOpenFullQibla={vi.fn()}
      />,
    );
    const control = screen.getByTestId("home-qibla-control");
    expect(control).toHaveAccessibleName(/Compass permission needed/);
    expect(control.querySelector(".home-qibla-inline-status")).toBeNull();
    expect(control.querySelector(".home-qibla-copy")).toHaveClass("sr-only");
    expect(control.querySelector(".home-qibla-glyph")).not.toBeNull();
    expect(screen.queryByTestId("home-qibla-mini-needle")).toBeNull();
    fireEvent.focus(control);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Enable compass");
    fireEvent.click(control);
    expect(requestPermission).toHaveBeenCalledOnce();
  });

  it.each(["waiting", "live", "aligned", "paused", "denied"] as const)(
    "keeps the mobile inline dial uncluttered for %s while keeping full accessible status",
    (status) => {
      render(
        <HomeQiblaControl
          compact
          inline
          language="en"
          hasCoordinates
          active
          status={status}
          turn={status === "live" || status === "aligned" ? 25 : null}
          aligned={status === "aligned"}
          onActivate={vi.fn()}
          onRequestPermission={vi.fn()}
          onOpenFullQibla={vi.fn()}
        />,
      );
      const control = screen.getByTestId("home-qibla-control");
      expect(control.querySelector(".home-qibla-inline-status")).toBeNull();
      expect(control.querySelector(".home-qibla-glyph")).not.toBeNull();
      expect(control.querySelector(".home-qibla-copy")).toHaveClass("sr-only");
      expect(control.getAttribute("aria-label")).toBeTruthy();
    },
  );

  it.each([
    ["poor", "Calibrate", /Unstable reading/],
    ["permissionRequired", "Enable compass", /Compass permission needed/],
    ["unsupported", "Open compass", /Compass unavailable/],
  ] as const)(
    "keeps compact %s status concise and preserves the full accessible state",
    (status, visible, accessible) => {
      render(
        <HomeQiblaControl
          compact
          language="en"
          hasCoordinates
          active
          status={status}
          turn={null}
          aligned={false}
          onActivate={vi.fn()}
          onRequestPermission={vi.fn()}
          onOpenFullQibla={vi.fn()}
        />,
      );
      expect(screen.getByTestId("home-qibla-status")).toHaveTextContent(visible);
      expect(screen.getByTestId("home-qibla-control")).toHaveAccessibleName(accessible);
      expect(screen.getByTestId("home-qibla-control").querySelector(".home-qibla-glyph")).toBeNull();
      expect(screen.getByTestId("home-qibla-announcement")).toHaveTextContent(accessible);
    },
  );
  it("keeps compact waiting copy short without losing the full accessible state", () => {
    render(
      <HomeQiblaControl
        compact
        language="en"
        hasCoordinates
        active
        status="waiting"
        turn={null}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={vi.fn()}
        onOpenFullQibla={vi.fn()}
      />,
    );
    expect(screen.getByTestId("home-qibla-status")).toHaveTextContent("Waiting…");
    expect(screen.getByTestId("home-qibla-control")).toHaveAccessibleName(/Finding direction/);
  });
  it("renders initial entry state and activates compact guidance on click", () => {
    const onActivate = vi.fn();
    const onRequestPermission = vi.fn();
    const onOpenFullQibla = vi.fn();

    render(
      <HomeQiblaControl
        language="ar"
        hasCoordinates
        active={false}
        status="off"
        turn={null}
        aligned={false}
        onActivate={onActivate}
        onRequestPermission={onRequestPermission}
        onOpenFullQibla={onOpenFullQibla}
      />,
    );

    const button = screen.getByTestId("home-qibla-control");
    expect(button).toHaveAttribute("data-qibla-state", "initial");
    expect(button).toHaveTextContent("القبلة");
    expect(button).toHaveTextContent("عرض الاتجاه");
    expect(button).toHaveAccessibleName(/تفعيل توجيه القبلة/);
    expect(screen.queryByTestId("home-qibla-mini-dial")).toBeNull();
    expect(button.querySelectorAll("button")).toHaveLength(0);

    fireEvent.click(button);
    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(onOpenFullQibla).not.toHaveBeenCalled();
    expect(onRequestPermission).not.toHaveBeenCalled();
  });

  it("handles permissionRequired using explicit activation gesture and blocks repeat requests while pending", () => {
    const onRequestPermission = vi.fn();
    const { rerender } = render(
      <HomeQiblaControl
        language="ar"
        hasCoordinates
        active
        requesting={false}
        status="permissionRequired"
        turn={null}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={onRequestPermission}
        onOpenFullQibla={vi.fn()}
      />,
    );

    const button = screen.getByTestId("home-qibla-control");
    expect(button).toHaveAttribute("data-qibla-state", "permissionRequired");
    expect(button).toHaveTextContent("يلزم إذن البوصلة");
    expect(button).toHaveAccessibleName(/السماح باستخدام البوصلة/);
    fireEvent.click(button);
    expect(onRequestPermission).toHaveBeenCalledTimes(1);

    rerender(
      <HomeQiblaControl
        language="ar"
        hasCoordinates
        active
        requesting
        status="permissionRequired"
        turn={null}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={onRequestPermission}
        onOpenFullQibla={vi.fn()}
      />,
    );

    expect(button).toHaveAttribute("aria-busy", "true");
    fireEvent.click(button);
    expect(onRequestPermission).toHaveBeenCalledTimes(1);
  });

  it("renders waiting, live clockwise/counterclockwise directions, aligned, uncertain, missing, and unavailable states", () => {
    const onOpenFullQibla = vi.fn();
    const { rerender } = render(
      <HomeQiblaControl
        language="ar"
        hasCoordinates
        active
        status="waiting"
        turn={null}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={vi.fn()}
        onOpenFullQibla={onOpenFullQibla}
      />,
    );

    const button = screen.getByTestId("home-qibla-control");
    expect(button).toHaveAttribute("data-qibla-state", "waiting");
    expect(button).toHaveTextContent("جارٍ تحديد الاتجاه…");
    expect(screen.getByTestId("home-qibla-mini-dial")).toBeInTheDocument();
    expect(screen.queryByTestId("home-qibla-mini-needle")).toBeNull();

    // Live clockwise turn in Arabic RTL keeps clockwise physical direction.
    rerender(
      <HomeQiblaControl
        language="ar"
        hasCoordinates
        active
        status="live"
        turn={30}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={vi.fn()}
        onOpenFullQibla={onOpenFullQibla}
      />,
    );
    expect(button).toHaveAttribute("data-qibla-state", "live");
    expect(button).toHaveTextContent("يمينًا ٣٠°");
    expect(button).toHaveAccessibleName(/فتح بوصلة القبلة الكاملة/);
    expect(screen.getByTestId("home-qibla-mini-needle")).toHaveAttribute("transform", "rotate(30 18 18)");
    expect(screen.getByTestId("home-qibla-announcement")).toHaveTextContent("استدر يمينًا");

    // Near 0 before alignment dwell completes stays holdSteady rather than premature aligned check.
    rerender(
      <HomeQiblaControl
        language="en"
        hasCoordinates
        active
        status="live"
        turn={0.2}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={vi.fn()}
        onOpenFullQibla={onOpenFullQibla}
      />,
    );
    expect(button).toHaveAttribute("data-qibla-state", "live");
    expect(button).toHaveTextContent("Hold steady…");

    // Reliably aligned.
    rerender(
      <HomeQiblaControl
        language="ar"
        hasCoordinates
        active
        status="live"
        turn={1}
        aligned
        onActivate={vi.fn()}
        onRequestPermission={vi.fn()}
        onOpenFullQibla={onOpenFullQibla}
      />,
    );
    expect(button).toHaveAttribute("data-qibla-state", "aligned");
    expect(button).toHaveAttribute("data-qibla-aligned", "true");
    expect(button).toHaveTextContent("باتجاه القبلة");
    fireEvent.click(button);
    expect(onOpenFullQibla).toHaveBeenCalledTimes(1);

    // Uncertain/stale state.
    rerender(
      <HomeQiblaControl
        language="ar"
        hasCoordinates
        active
        status="poor"
        turn={null}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={vi.fn()}
        onOpenFullQibla={onOpenFullQibla}
      />,
    );
    expect(button).toHaveAttribute("data-qibla-state", "uncertain");
    expect(button).toHaveTextContent("قراءة غير مستقرة");

    // Unsupported/denied state.
    rerender(
      <HomeQiblaControl
        language="en"
        hasCoordinates
        active
        status="unsupported"
        turn={null}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={vi.fn()}
        onOpenFullQibla={onOpenFullQibla}
      />,
    );
    expect(button).toHaveAttribute("data-qibla-state", "unavailable");
    expect(button).toHaveTextContent("Compass unavailable");

    // Missing coordinates routes directly to full Qiblah page.
    rerender(
      <HomeQiblaControl
        language="en"
        hasCoordinates={false}
        active={false}
        status="off"
        turn={null}
        aligned={false}
        onActivate={vi.fn()}
        onRequestPermission={vi.fn()}
        onOpenFullQibla={onOpenFullQibla}
      />,
    );
    expect(button).toHaveAttribute("data-qibla-state", "missingCoordinates");
    expect(button).toHaveTextContent("Location needed");
    fireEvent.click(button);
    expect(onOpenFullQibla).toHaveBeenCalledTimes(2);
  });
});
