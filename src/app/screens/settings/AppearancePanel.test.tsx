import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppearancePanel } from "./AppearancePanel";

function renderPanel() {
  const props = {
    language: "ar" as const,
    direction: "rtl" as const,
    themeMode: "midnight" as const,
    highContrast: true,
    onThemeModeChange: vi.fn(),
    onDisableHighContrast: vi.fn(),
    onLanguageChange: vi.fn(),
    calendarType: "hijri" as const,
    onCalendarTypeChange: vi.fn(),
    hijriDateOffset: 0,
    onHijriDateOffsetChange: vi.fn(),
    onBack: vi.fn(),
  };
  render(<AppearancePanel {...props} />);
  return props;
}

describe("AppearancePanel", () => {
  it("puts language and calendar before appearance choices", () => {
    render(
      <AppearancePanel
        language="ar"
        direction="rtl"
        themeMode="midnight"
        highContrast={false}
        onThemeModeChange={vi.fn()}
        onDisableHighContrast={vi.fn()}
        onLanguageChange={vi.fn()}
        onCalendarTypeChange={vi.fn()}
        onMasbahaAppearanceChange={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    const headings = screen.getAllByRole("heading").map((heading) => heading.textContent);
    expect(headings.indexOf("اللغة والتقويم")).toBeLessThan(headings.indexOf("مظهر التطبيق"));
    expect(headings.indexOf("اللغة والتقويم")).toBeLessThan(headings.indexOf("تصميم المسبحة"));
  });
  it.each(["ar", "en"] as const)("offers one image switch for categories and Home in %s", (language) => {
    const categories = vi.fn();
    const home = vi.fn();
    render(
      <AppearancePanel
        language={language}
        direction={language === "ar" ? "rtl" : "ltr"}
        themeMode="midnight"
        highContrast={false}
        categoryImages={false}
        homeWirdImages={false}
        onCategoryImagesChange={categories}
        onHomeWirdImagesChange={home}
        onThemeModeChange={vi.fn()}
        onDisableHighContrast={vi.fn()}
        onLanguageChange={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    const control = screen.getByRole("switch", { name: language === "ar" ? /صور البطاقات/ : /Card images/ });
    expect(screen.getAllByRole("switch")).toHaveLength(1);
    expect(screen.queryByRole("radio", { name: /^(Images|Icons|صور|أيقونات)$/ })).not.toBeInTheDocument();
    expect(screen.queryByTestId("category-discovery-image")).not.toBeInTheDocument();
    fireEvent.click(control);
    expect(categories).toHaveBeenCalledWith(true);
    expect(home).toHaveBeenCalledWith(true);
  });
  it.each(["ar", "en"] as const)("offers independent radio choices for wird progress in %s", (language) => {
    const change = vi.fn();
    const theme = vi.fn();
    const props = {
      language,
      direction: language === "ar" ? ("rtl" as const) : ("ltr" as const),
      themeMode: "midnight" as const,
      highContrast: false,
      onThemeModeChange: theme,
      onDisableHighContrast: vi.fn(),
      onLanguageChange: vi.fn(),
      onBack: vi.fn(),
      onWirdProgressStyleChange: change,
    };
    const view = render(<AppearancePanel {...props} />);
    const ring = screen.getByTestId("wird-progress-style-ring");
    const line = screen.getByTestId("wird-progress-style-line");
    expect(ring).toBeChecked();
    fireEvent.click(line);
    expect(change).toHaveBeenLastCalledWith("line");
    expect(theme).not.toHaveBeenCalled();
    view.rerender(<AppearancePanel {...props} wirdProgressStyle="line" />);
    expect(line).toBeChecked();
    fireEvent.click(ring);
    expect(change).toHaveBeenLastCalledWith("ring");
  });
  it("changes Masbaha design independently of the app's color theme", () => {
    const look = vi.fn(),
      theme = vi.fn();
    render(
      <AppearancePanel
        language="en"
        direction="ltr"
        themeMode="light"
        highContrast={false}
        masbahaAppearance="beads"
        onMasbahaAppearanceChange={look}
        onThemeModeChange={theme}
        onDisableHighContrast={vi.fn()}
        onLanguageChange={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    const group = screen.getByRole("radiogroup", { name: "Masbaha design" });
    expect(within(group).getByRole("radio", { name: "Beads" })).toBeChecked();
    fireEvent.click(within(group).getByRole("radio", { name: "Minimal" }));
    expect(look).toHaveBeenCalledWith("minimal");
    expect(theme).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("theme-option-dark"));
    expect(theme).toHaveBeenCalledWith("dark");
    expect(look).toHaveBeenCalledTimes(1);
  });

  it.each(["ar", "en"] as const)("offers a reversible prayer strip layout choice in %s", (language) => {
    const change = vi.fn();
    render(
      <AppearancePanel
        language={language}
        direction={language === "ar" ? "rtl" : "ltr"}
        themeMode="midnight"
        highContrast={false}
        prayerStripVariant="classic"
        onPrayerStripVariantChange={change}
        onThemeModeChange={vi.fn()}
        onDisableHighContrast={vi.fn()}
        onLanguageChange={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    const group = screen.getByRole("radiogroup", {
      name: language === "ar" ? "تصميم شريط الصلاة" : "Prayer strip layout",
    });
    expect(within(group).getByRole("radio", { name: language === "ar" ? "كلاسيكي" : "Classic" })).toBeChecked();
    fireEvent.click(within(group).getByRole("radio", { name: language === "ar" ? "محسّن" : "Refined" }));
    expect(change).toHaveBeenCalledWith("refined");
  });
  it.each(["ar", "en"] as const)("offers a five-card visibility switch in %s", (language) => {
    const change = vi.fn();
    render(
      <AppearancePanel
        language={language}
        direction={language === "ar" ? "rtl" : "ltr"}
        themeMode="midnight"
        highContrast={false}
        showPrayerCards
        onShowPrayerCardsChange={change}
        onThemeModeChange={vi.fn()}
        onDisableHighContrast={vi.fn()}
        onLanguageChange={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    const toggle = screen.getByRole("switch", {
      name: language === "ar" ? "إظهار بطاقات الصلوات الخمس" : "Show the five prayer cards",
    });
    expect(toggle).toHaveAttribute("aria-checked", "true");
    fireEvent.click(toggle);
    expect(change).toHaveBeenCalledWith(false);
  });
  it("offers the saved paper texture switch with clear accessibility precedence", () => {
    const change = vi.fn();
    const props = {
      language: "en" as const,
      direction: "ltr" as const,
      themeMode: "midnight" as const,
      highContrast: true,
      onThemeModeChange: vi.fn(),
      onDisableHighContrast: vi.fn(),
      onLanguageChange: vi.fn(),
      onBack: vi.fn(),
      onPaperTextureChange: change,
    };
    const view = render(<AppearancePanel {...props} paperTexture={false} />);
    const toggle = screen.getByRole("switch", { name: "Paper texture" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(screen.getByText(/Your choice is saved/)).toBeVisible();
    fireEvent.click(toggle);
    expect(change).toHaveBeenCalledWith(true);
    view.rerender(<AppearancePanel {...props} paperTexture />);
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });
  it("exposes independent app and Home choices without resetting Home on app selection", () => {
    const app = vi.fn();
    const home = vi.fn();
    const props = {
      language: "en" as const,
      direction: "ltr" as const,
      themeMode: "midnight" as const,
      highContrast: false,
      onThemeModeChange: vi.fn(),
      onDisableHighContrast: vi.fn(),
      onLanguageChange: vi.fn(),
      onBack: vi.fn(),
      onAppMaterialChange: app,
      onHomeMaterialChange: home,
    };
    const { rerender } = render(<AppearancePanel {...props} appMaterial="solid" homeMaterial="inherit" />);
    const global = within(screen.getByRole("radiogroup", { name: "App appearance" }));
    expect(screen.getByRole("heading", { name: "App material" })).toBeVisible();
    expect(global.getAllByRole("radio")).toHaveLength(2);
    fireEvent.click(global.getByRole("radio", { name: "Glass" }));
    expect(app).toHaveBeenCalledWith("glass");
    expect(home).not.toHaveBeenCalled();
    expect(screen.getByRole("radiogroup", { name: "Home appearance" })).toBeVisible();
    fireEvent.click(screen.getByRole("switch", { name: "Same as app" }));
    expect(home).toHaveBeenLastCalledWith("solid");
    rerender(<AppearancePanel {...props} appMaterial="solid" homeMaterial="glass" />);
    expect(within(screen.getByRole("radiogroup", { name: "Home appearance" })).getAllByRole("radio")).toHaveLength(2);
    fireEvent.click(screen.getByRole("switch", { name: "Same as app" }));
    expect(home).toHaveBeenLastCalledWith("inherit");
  });
  it.each(["solid", "glass"] as const)(
    "preserves a %s Home override when changing or reselecting the app",
    (homeMaterial) => {
      const app = vi.fn();
      const home = vi.fn();
      const props = {
        language: "en" as const,
        direction: "ltr" as const,
        themeMode: "midnight" as const,
        highContrast: false,
        onThemeModeChange: vi.fn(),
        onDisableHighContrast: vi.fn(),
        onLanguageChange: vi.fn(),
        onBack: vi.fn(),
        onAppMaterialChange: app,
        onHomeMaterialChange: home,
        homeMaterial,
      };
      const view = render(<AppearancePanel {...props} appMaterial="solid" />);
      fireEvent.click(
        within(screen.getByRole("radiogroup", { name: "App appearance" })).getByRole("radio", { name: "Glass" }),
      );
      expect(app).toHaveBeenLastCalledWith("glass");
      expect(home).not.toHaveBeenCalled();
      view.rerender(<AppearancePanel {...props} appMaterial="glass" />);
      fireEvent.click(
        within(screen.getByRole("radiogroup", { name: "App appearance" })).getByRole("radio", { name: "Glass" }),
      );
      expect(app).toHaveBeenCalledTimes(2);
      expect(home).not.toHaveBeenCalled();
      fireEvent.click(
        within(screen.getByRole("radiogroup", { name: "Home appearance" })).getByRole("radio", { name: "Opaque" }),
      );
      expect(home).toHaveBeenLastCalledWith("solid");
      expect(app).toHaveBeenCalledTimes(2);
    },
  );
  it("keeps images and transparency as independent appearance choices", () => {
    const onImages = vi.fn();
    const onTransparency = vi.fn();
    render(
      <AppearancePanel
        language="en"
        direction="ltr"
        themeMode="midnight"
        highContrast={false}
        onThemeModeChange={vi.fn()}
        onDisableHighContrast={vi.fn()}
        onLanguageChange={vi.fn()}
        onBack={vi.fn()}
        homeWirdImages={false}
        onHomeWirdImagesChange={onImages}
        reduceTransparency={true}
        onReduceTransparencyChange={onTransparency}
      />,
    );
    fireEvent.click(screen.getByRole("switch", { name: /Card images/ }));
    expect(onImages).toHaveBeenCalledWith(true);
    expect(onTransparency).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("switch", { name: /^Transparency/ }));
    expect(onTransparency).toHaveBeenCalledWith(false);
  });
  it("keeps theme, language, calendar and regional correction available in their own section", () => {
    const props = renderPanel();
    fireEvent.click(screen.getByTestId("theme-option-light"));
    fireEvent.click(screen.getByTestId("settings-language-en"));
    fireEvent.click(screen.getByTestId("calendar-gregorian"));
    fireEvent.click(screen.getByTestId("offset-plus-1"));
    expect(props.onThemeModeChange).toHaveBeenCalledWith("light");
    expect(props.onLanguageChange).toHaveBeenCalledWith("en");
    expect(props.onCalendarTypeChange).toHaveBeenCalledWith("gregorian");
    expect(props.onHijriDateOffsetChange).toHaveBeenCalledWith(1);
    expect(screen.getAllByRole("radiogroup").every((group) => group.getAttribute("dir") === "rtl")).toBe(true);
  });

  it("retains actionable high contrast feedback", () => {
    const props = renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "إيقاف التباين العالي" }));
    expect(props.onDisableHighContrast).toHaveBeenCalledOnce();
  });
});
