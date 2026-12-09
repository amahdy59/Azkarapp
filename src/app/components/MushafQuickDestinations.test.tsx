import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MushafAyahLookup, MushafShortcutEditor } from "./MushafQuickDestinations";
import { DEFAULT_MUSHAF_SHORTCUTS } from "../mushafDestinations";

describe("Mushaf destination controls", () => {
  it("keeps max-six selection accessible and supports named/localized Juz search", () => {
    const change = vi.fn();
    const { rerender } = render(
      <MushafShortcutEditor language="ar" value={DEFAULT_MUSHAF_SHORTCUTS} onChange={change} />,
    );
    expect(screen.getByRole("checkbox", { name: "آل عمران" })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "الفاتحة" }));
    expect(change).toHaveBeenLastCalledWith(DEFAULT_MUSHAF_SHORTCUTS.slice(1));
    rerender(<MushafShortcutEditor language="ar" value={[]} onChange={change} />);
    fireEvent.click(screen.getByRole("radio", { name: "الأجزاء" }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "عم" } });
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    fireEvent.click(screen.getByRole("checkbox", { name: "جزء عمّ" }));
    expect(change).toHaveBeenLastCalledWith(["juz:30"]);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "۳" } });
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(screen.getByRole("checkbox", { name: "الجزء الثالث" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "not a juz" } });
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });
  it("validates localized ayah input and exposes loading/failure without changing its selection", () => {
    const lookup = vi.fn(),
      edit = vi.fn();
    const { rerender } = render(
      <MushafAyahLookup language="en" busy={false} error="" onLookup={lookup} onEdit={edit} />,
    );
    const details = screen.getByText("Surah and ayah").closest("details")!;
    details.open = true;
    fireEvent(details, new Event("toggle", { bubbles: true }));
    fireEvent.change(screen.getByRole("combobox", { name: "Surah" }), { target: { value: "2" } });
    expect(edit).toHaveBeenCalled();
    const ayah = screen.getByRole("textbox", { name: "Ayah number" });
    fireEvent.change(ayah, { target: { value: "2.3" } });
    fireEvent.submit(ayah.closest("form")!);
    expect(lookup).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("1 to 286");
    fireEvent.change(ayah, { target: { value: "۲۵۵" } });
    fireEvent.submit(ayah.closest("form")!);
    expect(lookup).toHaveBeenLastCalledWith(2, 255);
    rerender(<MushafAyahLookup language="en" busy error="" onLookup={lookup} onEdit={edit} />);
    expect(screen.getByRole("button", { name: "Find ayah" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Finding");
    rerender(<MushafAyahLookup language="en" busy={false} error="Page unavailable" onLookup={lookup} onEdit={edit} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Page unavailable");
    expect(ayah).toHaveValue("۲۵۵");
  });
});
