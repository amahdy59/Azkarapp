import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WorshipPractice } from "./WorshipPractice";

describe("non-punitive practice", () => {
  it("gives a recovery hint, supports keyboard-equivalent ordering buttons and explains the result", () => {
    render(<WorshipPractice guide="prayer" language="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Check the order" }));
    expect(screen.getByRole("status").textContent).toContain("try again");
    fireEvent.click(screen.getByRole("button", { name: "Move earlier: الركوع" }));
    expect(screen.getByRole("status").textContent).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "Move earlier: الاعتدال بعد الركوع" }));
    fireEvent.click(screen.getByRole("button", { name: "Move earlier: الاعتدال بعد الركوع" }));
    fireEvent.click(screen.getByRole("button", { name: "Check the order" }));
    expect(screen.getByRole("status").textContent).toContain("sequence shown");
    expect(screen.getByText(/does not assess your physical/)).toBeTruthy();
  });
});
