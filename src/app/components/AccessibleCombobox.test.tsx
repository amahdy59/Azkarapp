import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AccessibleCombobox } from "./AccessibleCombobox";
import { Modal } from "./ResponsiveSheet";
import { dismissTopOverlay } from "../hooks/useOverlayBack";

const testOptions = [
  { id: 1, label: "Al-Fatihah", secondaryLabel: "1–1", badge: 1 },
  { id: 2, label: "Al-Baqarah", secondaryLabel: "2–286", badge: 2 },
  { id: 18, label: "Al-Kahf", secondaryLabel: "1–110", badge: 18 },
];

describe("AccessibleCombobox", () => {
  it.each([
    ["ArrowUp", 18],
    ["Home", 1],
    ["End", 18],
  ])("starts %s navigation from the touch-focused popup", (key, id) => {
    render(<AccessibleCombobox label="Surah" options={testOptions} value={1} onChange={vi.fn()} />);
    const trigger = screen.getByRole("combobox");
    const pointer = new Event("pointerdown", { bubbles: true });
    Object.defineProperty(pointer, "pointerType", { value: "touch" });
    fireEvent(trigger, pointer);
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Surah" }), { key });
    const search = screen.getByRole("textbox");
    expect(search).toHaveFocus();
    expect(search.getAttribute("aria-activedescendant")).toBe(
      screen.getAllByRole("option").find((option) => option.id.endsWith(`-option-${id}`))!.id,
    );
  });

  it("dismisses the touch picker with Back before its parent dialog", async () => {
    const closeParent = vi.fn();
    render(
      <Modal open onClose={closeParent} title="Reading plan" direction="ltr">
        <AccessibleCombobox label="Surah" options={testOptions} value={1} onChange={vi.fn()} />
      </Modal>,
    );
    const trigger = screen.getByRole("combobox");
    const pointer = new Event("pointerdown", { bubbles: true });
    Object.defineProperty(pointer, "pointerType", { value: "touch" });
    fireEvent(trigger, pointer);
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Surah" }), { key: "ArrowDown" });
    // Use the same dispatcher as the Android Back owner.
    act(() => expect(dismissTopOverlay()).toBe(true));
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    expect(closeParent).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
    expect(screen.getByRole("dialog", { name: "Reading plan" })).toBeVisible();
  });

  it("continues with keyboard navigation after touch opening without processing input arrows twice", () => {
    const onChange = vi.fn();
    render(<AccessibleCombobox label="Surah" options={testOptions} value={1} onChange={onChange} />);
    const trigger = screen.getByRole("combobox");
    const pointer = new Event("pointerdown", { bubbles: true });
    Object.defineProperty(pointer, "pointerType", { value: "touch" });
    fireEvent(trigger, pointer);
    fireEvent.click(trigger);
    const popup = screen.getByRole("dialog", { name: "Surah" });
    const search = screen.getByRole("textbox");
    expect(popup).toHaveFocus();
    fireEvent.keyDown(popup, { key: "ArrowDown" });
    expect(search).toHaveFocus();
    expect(search).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[0]!.id);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(search, { key: "ArrowDown" });
    expect(search).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[1]!.id);
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(2);
    expect(trigger).toHaveFocus();
  });

  it("opens a touch picker without focusing search or summoning its keyboard", () => {
    render(<AccessibleCombobox label="Surah" options={testOptions} value={1} onChange={vi.fn()} />);
    const trigger = screen.getByRole("combobox");
    const pointer = new Event("pointerdown", { bubbles: true });
    Object.defineProperty(pointer, "pointerType", { value: "touch" });
    fireEvent(trigger, pointer);
    fireEvent.click(trigger);
    expect(screen.getByRole("textbox")).not.toHaveFocus();
    expect(document.activeElement).toHaveAttribute("data-slot", "combobox-content");
    fireEvent.focus(screen.getByRole("textbox"));
    screen.getByRole("textbox").focus();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Kahf" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });
  it("keeps options stationary under the pointer while keyboard navigation scrolls", () => {
    const onChange = vi.fn();
    render(<AccessibleCombobox label="Surah" options={testOptions} value={1} onChange={onChange} />);
    fireEvent.click(screen.getByRole("combobox"));
    const option = screen.getAllByRole("option")[2]!;
    const scroll = vi.fn();
    option.scrollIntoView = scroll;
    fireEvent.mouseEnter(option);
    expect(scroll).not.toHaveBeenCalled();
    expect(fireEvent.mouseDown(option)).toBe(false);
    expect(screen.getByRole("textbox")).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "End" });
    expect(scroll).toHaveBeenCalledWith({ block: "nearest" });
    fireEvent.click(option);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(18);
  });

  it("keeps Escape inside the picker so its parent dialog remains open", async () => {
    const closeParent = vi.fn();
    render(
      <Modal open onClose={closeParent} title="Reading plan" direction="ltr">
        <AccessibleCombobox label="Surah" value={1} options={testOptions} onChange={vi.fn()} />
      </Modal>,
    );
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    expect(closeParent).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    expect(screen.getByRole("combobox")).toHaveFocus();
    expect(screen.getByRole("dialog", { name: "Reading plan" })).toBeVisible();
  });
  it("finds a Quran choice by its other-language name and selects it with the keyboard", () => {
    const onChange = vi.fn();
    render(
      <AccessibleCombobox
        label="Select Surah"
        language="en"
        options={[
          { id: 1, label: "Al-Fatihah", keywords: ["الفاتحة"] },
          { id: 18, label: "Al-Kahf", keywords: ["الكهف", "Cave"] },
        ]}
        value={1}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("combobox"));
    const search = screen.getByRole("textbox");
    fireEvent.change(search, { target: { value: "الكهف" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option")).toHaveTextContent("Al-Kahf");
    fireEvent.change(search, { target: { value: "CAVE" } });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(18);
    expect(screen.getByRole("combobox")).toHaveFocus();
  });
  it("renders with trigger showing selected option and opens on click", () => {
    const onChange = vi.fn();
    render(<AccessibleCombobox label="Select Surah" options={testOptions} value={2} onChange={onChange} />);

    const combobox = screen.getByRole("combobox", { name: /Select Surah/i });
    expect(combobox).toBeInTheDocument();
    expect(combobox).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Al-Baqarah")).toBeInTheDocument();

    fireEvent.click(combobox);
    expect(combobox).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("portals the protected popup outside its card and names it for the field", () => {
    const { container } = render(
      <AccessibleCombobox label="Select Surah" options={testOptions} value={1} onChange={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole("combobox"));
    const popup = screen.getByRole("dialog", { name: "Select Surah" });
    expect(container).not.toContainElement(popup);
    expect(popup).toHaveAttribute("data-dropdown-surface");
    expect(popup).toContainElement(screen.getByRole("listbox"));
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("filters options via search input", () => {
    const onChange = vi.fn();
    render(<AccessibleCombobox label="Select Surah" options={testOptions} value={1} onChange={onChange} />);

    fireEvent.click(screen.getByRole("combobox"));
    const searchInput = screen.getByRole("textbox");
    fireEvent.change(searchInput, { target: { value: "kahf" } });

    const listbox = screen.getByRole("listbox");
    expect(within(listbox).getByText("Al-Kahf")).toBeInTheDocument();
    expect(within(listbox).queryByText("Al-Fatihah")).not.toBeInTheDocument();
    expect(within(listbox).queryByText("Al-Baqarah")).not.toBeInTheDocument();
  });

  it("selects an option on click and calls onChange", () => {
    const onChange = vi.fn();
    render(<AccessibleCombobox label="Select Surah" options={testOptions} value={1} onChange={onChange} />);

    fireEvent.click(screen.getByRole("combobox"));
    const listbox = screen.getByRole("listbox");
    fireEvent.click(within(listbox).getByText("Al-Kahf"));

    expect(onChange).toHaveBeenCalledWith(18);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes on Escape key press", () => {
    render(<AccessibleCombobox label="Select Surah" options={testOptions} value={1} onChange={vi.fn()} />);

    const combobox = screen.getByRole("combobox");
    fireEvent.click(combobox);
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    fireEvent.keyDown(combobox, { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("restores the trigger when the popup layer handles Escape before React", async () => {
    render(<AccessibleCombobox label="Select Surah" options={testOptions} value={1} onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
  });

  it("announces the active option through the search field and preserves text editing keys", () => {
    render(<AccessibleCombobox label="Select Surah" options={testOptions} value={1} onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole("combobox"));
    const search = screen.getByRole("textbox");
    fireEvent.keyDown(search, { key: "ArrowDown" });
    const active = search.getAttribute("aria-activedescendant");
    expect(active).toBe(screen.getAllByRole("option")[0]!.id);
    fireEvent.keyDown(search, { key: "End" });
    expect(search).toHaveAttribute("aria-activedescendant", active);
    fireEvent.change(search, { target: { value: "kahf" } });
    fireEvent.click(screen.getByRole("button", { name: "مسح" }));
    expect(search).not.toHaveAttribute("aria-activedescendant");
    expect(search).toHaveFocus();
  });

  it("selects an option once and closes when keyboard focus leaves the popup", () => {
    const onChange = vi.fn();
    render(<AccessibleCombobox label="Select Surah" options={testOptions} value={1} onChange={onChange} />);
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.keyDown(screen.getAllByRole("option")[1]!, { key: "Enter" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(2);
    expect(screen.getByRole("combobox")).toHaveFocus();
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Tab" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
