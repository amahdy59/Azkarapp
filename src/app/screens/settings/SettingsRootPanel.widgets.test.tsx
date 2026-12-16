import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SettingsRootPanel } from "./SettingsRootPanel";

const openNativeWidgetGallery = vi.fn(async () => true);
vi.mock("../../native/widgets", () => ({
  nativeWidgetGalleryAvailable: () => true,
  openNativeWidgetGallery: () => openNativeWidgetGallery(),
}));

it("offers one direct, searchable Android widget destination", () => {
  render(
    <SettingsRootPanel
      language="en"
      direction="ltr"
      themeMode="midnight"
      highContrast={true}
      reduceMotion={false}
      onThemeModeChange={vi.fn()}
      onDisableHighContrast={vi.fn()}
      onLanguageChange={vi.fn()}
      isGuest
      isSyncing={false}
      syncError=""
      quietProgressEnabled={false}
      onNav={vi.fn()}
    />,
  );
  expect(screen.getByTestId("settings-sub-widgets")).toHaveTextContent("Choose and preview widgets");
  expect(screen.getByRole("button", { name: /Home-screen widgets/ })).toBeInTheDocument();
  expect(screen.getByTestId("settings-sub-accessibility")).toHaveTextContent("High contrast on · Reduce motion off");
  const appearance = screen.getByTestId("settings-sub-appearance");
  const reading = screen.getByTestId("settings-sub-reading");
  const accessibility = screen.getByTestId("settings-sub-accessibility");
  expect(appearance.compareDocumentPosition(reading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(reading.compareDocumentPosition(accessibility) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "widget" } });
  expect(screen.getByTestId("settings-sub-widgets")).toHaveTextContent("Choose and preview widgets");
  fireEvent.click(screen.getByTestId("settings-sub-widgets"));
  expect(openNativeWidgetGallery).toHaveBeenCalledOnce();
});
