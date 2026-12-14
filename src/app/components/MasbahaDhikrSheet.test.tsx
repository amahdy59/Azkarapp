import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { MasbahaDhikrSheet } from "./MasbahaDhikrSheet";
import { AUTHENTIC_AZKAR_COLLECTION } from "../content/authenticAzkar";

it("applies a row immediately and keeps saved counts visible", async () => {
  const choose = vi.fn();
  render(
    <MasbahaDhikrSheet
      items={AUTHENTIC_AZKAR_COLLECTION}
      current={AUTHENTIC_AZKAR_COLLECTION[0]!}
      savedItems={{ auth_subhanallah_wabihamdihi: { count: 64, target: 100 } }}
      language="en"
      direction="ltr"
      onContinue={choose}
      onClose={vi.fn()}
    />,
  );
  const user = userEvent.setup();
  expect(screen.getByText("64 / 100")).toBeVisible();
  await user.click(screen.getByTestId("zikr-option-auth_la_hawla_wala_quwwata"));
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Continue", exact: true })).not.toBeInTheDocument();
  expect(choose).toHaveBeenCalledWith(
    AUTHENTIC_AZKAR_COLLECTION.find((item) => item.id === "auth_la_hawla_wala_quwwata"),
  );
});

it("finds diacritic-free Arabic phrases and provides empty-search recovery without committing", async () => {
  const choose = vi.fn(),
    close = vi.fn();
  render(
    <MasbahaDhikrSheet
      items={[
        ...AUTHENTIC_AZKAR_COLLECTION,
        ...AUTHENTIC_AZKAR_COLLECTION.slice(0, 5).map((item) => ({ ...item, id: item.id + "-extra" })),
      ]}
      current={AUTHENTIC_AZKAR_COLLECTION[0]!}
      savedItems={{}}
      language="ar"
      direction="rtl"
      onContinue={choose}
      onClose={close}
    />,
  );
  const input = screen.getByRole("searchbox");
  fireEvent.change(input, { target: { value: "سبحان الله وبحمده" } });
  expect(screen.getByTestId("zikr-option-auth_subhanallah_wabihamdihi")).toBeVisible();
  fireEvent.change(input, { target: { value: "zzzz" } });
  expect(screen.getByRole("status")).toHaveTextContent("لا يوجد ذكر مأثور يطابق هذا البحث.");
  expect(screen.queryByRole("button", { name: "متابعة", exact: true })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "مسح البحث", exact: true }));
  expect(screen.getAllByTestId(/^zikr-option-/)).toHaveLength(14);
  await userEvent.click(screen.getByRole("button", { name: "إغلاق", exact: true }));
  expect(close).toHaveBeenCalledOnce();
  expect(choose).not.toHaveBeenCalled();
});
