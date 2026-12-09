import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ReminderTimePicker } from "./ReminderTimePicker";

describe("ReminderTimePicker", () => {
  it.each([
    ["00:08", "PM", "12:08"],
    ["23:59", "AM", "11:59"],
  ])("preserves minutes across the period change from %s", async (value, period, expected) => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ReminderTimePicker language="en" label="Morning adhkar" value={value} disabled={false} onChange={onChange} />,
    );
    await user.click(screen.getByRole("button", { name: /Morning adhkar/ }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("combobox", { name: "Period" }));
    await user.click(screen.getByRole("option", { name: period, exact: true }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(within(dialog).getByRole("button", { name: "Set time" }));
    expect(onChange).toHaveBeenCalledWith(expected);
  });
  it("cancels without writing and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ReminderTimePicker language="en" label="Morning adhkar" value="07:30" disabled={false} onChange={onChange} />,
    );
    const trigger = screen.getByRole("button", { name: /Morning adhkar/ });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
    fireEvent.click(trigger);
    expect(screen.getByRole("combobox", { name: "Minute" })).toHaveTextContent("30");
  });
});
