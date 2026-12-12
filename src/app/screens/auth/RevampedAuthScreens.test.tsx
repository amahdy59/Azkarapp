import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "../../i18n";
import { EmailInputScreen, LoginScreen, OTPScreen } from "./RevampedAuthScreens";

describe("shared authentication actions", () => {
  it("preserves guest entry when account providers are unavailable", () => {
    const onGuest = vi.fn();
    render(
      <LoginScreen
        language="en"
        providerFlags={{ google: false, email: false, apple: false }}
        onGuest={onGuest}
        onGoogle={vi.fn()}
        onEmail={vi.fn()}
        onApple={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByTestId("continue-as-guest"));
    expect(onGuest).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: /Google/ })).not.toBeInTheDocument();
  });

  it("retains email validation and prevents a repeated send while pending", () => {
    const props = {
      language: "en" as const,
      initialEmail: "",
      errorMessage: "",
      isSending: false,
      onSend: vi.fn(),
      onBack: vi.fn(),
      onSkip: vi.fn(),
    };
    const { rerender } = render(<EmailInputScreen {...props} />);
    const send = screen.getByRole("button", { name: t("en", "auth.sendVerificationCode") });
    expect(send).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "reader@example.com" } });
    fireEvent.click(send);
    expect(props.onSend).toHaveBeenCalledWith("reader@example.com");
    rerender(<EmailInputScreen {...props} isSending />);
    const pending = screen.getByRole("button", { name: t("en", "common.sending") });
    expect(pending).toBeDisabled();
    fireEvent.click(pending);
    expect(props.onSend).toHaveBeenCalledOnce();
  });
});

it("accepts mixed numeral forms and only restarts the timer after a successful resend", async () => {
  vi.useFakeTimers();
  try {
    const onVerify = vi.fn();
    const onResend = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(
      <OTPScreen
        language="ar"
        maskedEmail="a***@example.com"
        errorMessage=""
        isVerifying={false}
        isResending={false}
        onVerify={onVerify}
        onResend={onResend}
        onBack={vi.fn()}
        onDifferent={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "١٢۳۴56" } });
    fireEvent.click(screen.getByRole("button", { name: t("ar", "common.verify") }));
    expect(onVerify).toHaveBeenCalledWith("123456");
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    const resend = () => screen.getByRole("button", { name: t("ar", "common.resend") });
    await act(async () => {
      fireEvent.click(resend());
    });
    expect(resend()).toBeEnabled();
    await act(async () => {
      fireEvent.click(resend());
    });
    expect(screen.getByText("1:00")).toBeVisible();
  } finally {
    vi.useRealTimers();
  }
});
