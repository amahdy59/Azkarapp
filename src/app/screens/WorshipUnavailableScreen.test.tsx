import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorshipUnavailableScreen } from "./WorshipUnavailableScreen";

describe("unreviewed guide recovery", () => {
  it.each(["en", "ar"] as const)("offers a localized recovery action in %s", (language) => {
    const onBack = vi.fn();
    const direction = language === "ar" ? "rtl" : "ltr";
    const { container } = render(
      <WorshipUnavailableScreen guide="wudu" language={language} direction={direction} onBack={onBack} />,
    );
    expect(container.firstElementChild).toHaveAttribute("dir", direction);
    expect(screen.getByRole("heading")).toHaveTextContent(
      language === "ar" ? "هذا الدليل بانتظار المراجعة" : "This guide is awaiting review",
    );
    fireEvent.click(screen.getByRole("button", { name: language === "ar" ? "تعلّم" : "Learn", exact: true }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(screen.queryByTestId("worship-artwork")).not.toBeInTheDocument();
  });
});
