import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ShareDesignPicker, ShareFormatSelect, SHARE_FORMATS } from "./ShareFormatSelect";
import { t } from "../i18n";

it.each(["ar", "en"] as const)(
  "exposes localized frame choices with keyboard and selected semantics in %s",
  async (language) => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<ShareDesignPicker value="editorial" onChange={change} language={language} />);
    const group = screen.getByRole("group", { name: t(language, "shareStudio.cardDesign") });
    expect(within(group).getByRole("button", { name: t(language, "shareStudio.editorialDesign") })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const signature = within(group).getByRole("button", { name: t(language, "shareStudio.signatureDesign") });
    signature.focus();
    await user.keyboard("{Enter}");
    expect(change).toHaveBeenCalledWith("signature");
    expect(signature).toHaveFocus();
  },
);

it.each(["ar", "en"] as const)(
  "offers all four common sizes with two localized destination tags in %s",
  async (language) => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<ShareFormatSelect value="story" onChange={change} language={language} />);
    expect(screen.getByTestId("share-format-platforms").children).toHaveLength(2);
    expect(screen.getByTestId("share-format-platforms")).toBeVisible();
    await user.click(screen.getByRole("combobox", { name: t(language, "shareStudio.format") }));
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(4);
    SHARE_FORMATS.forEach((format, index) => {
      expect(options[index]).toHaveAccessibleName(t(language, `shareStudio.${format}`));
      expect(within(options[index]!).getByTestId("share-format-platforms").children).toHaveLength(2);
    });
    await user.click(screen.getByRole("option", { name: t(language, "shareStudio.tall"), exact: true }));
    expect(change).toHaveBeenCalledWith("tall");
    expect(screen.getByRole("combobox")).toHaveFocus();
  },
);
