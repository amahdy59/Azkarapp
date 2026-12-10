import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MushafAyahSelectionBar } from "./MushafAyahSelectionBar";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from "./ui/dropdown-menu";

const base = {
  language: "en" as const,
  theme: "midnight" as const,
  onShare: vi.fn(),
  onDetails: vi.fn(),
  onCopy: vi.fn(),
  onBookmark: vi.fn(),
};
describe("reader-level selected ayah actions", () => {
  it("focuses the owning study menu trigger before opening sharing", async () => {
    const user = userEvent.setup();
    const share = vi.fn(() => expect(screen.getByRole("button", { name: "Study options" })).toHaveFocus());
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button>Study options</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <MushafAyahSelectionBar
            {...base}
            onShare={share}
            variant="menu-items"
            showShareInMenu
            selection={{ key: "2:27", page: 5 }}
          />
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "Study options" }));
    await user.click(screen.getByRole("menuitem", { name: "Share ayah 2:27" }));
    expect(share).toHaveBeenCalledOnce();
  });
  it("renders no extra hint/action row without a deliberate selection", () => {
    const { container } = render(<MushafAyahSelectionBar {...base} selection={null} />);
    expect(container).toBeEmptyDOMElement();
  });
  it("updates one stable row without opening a menu and shares only when requested", async () => {
    const share = vi.fn();
    const user = userEvent.setup();
    const view = render(<MushafAyahSelectionBar {...base} onShare={share} selection={{ key: "33:34", page: 422 }} />);
    const button = screen.getByRole("button", { name: "Share and ayah options" });
    view.rerender(<MushafAyahSelectionBar {...base} onShare={share} selection={{ key: "33:35", page: 422 }} />);
    expect(screen.getByRole("button", { name: "Share and ayah options" })).toBe(button);
    expect(screen.getByRole("status")).toHaveTextContent("33:35");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(share).not.toHaveBeenCalled();
    await user.click(button);
    expect(share).not.toHaveBeenCalled();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await user.click(screen.getByRole("menuitem", { name: "Share ayah 33:35" }));
    expect(share).toHaveBeenCalledOnce();
  });
  it("groups actions in a protected menu, dismisses to its trigger, and retains selection", async () => {
    const user = userEvent.setup();
    render(<MushafAyahSelectionBar {...base} selection={{ key: "33:34", page: 422 }} />);
    const more = screen.getByRole("button", { name: "Share and ayah options" });
    await user.click(more);
    expect(screen.getByRole("menu")).toHaveAttribute("data-dropdown-surface", "");
    expect(screen.getByRole("menuitem", { name: "Copy ayah" })).toBeVisible();
    await user.keyboard("{Escape}");
    expect(more).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("33:34");
    await user.click(more);
    await user.click(screen.getByRole("menuitem", { name: "Bookmark ayah" }));
    expect(base.onBookmark).toHaveBeenCalledOnce();
  });
  it("retains copy feedback and busy protection in the combined Arabic menu", async () => {
    const user = userEvent.setup();
    const copy = vi.fn();
    const view = render(
      <MushafAyahSelectionBar {...base} language="ar" onCopy={copy} selection={{ key: "2:27", page: 5 }} />,
    );
    await user.click(screen.getByRole("button", { name: "المشاركة وخيارات الآية" }));
    await user.click(screen.getByRole("menuitem", { name: "نسخ الآية" }));
    expect(copy).toHaveBeenCalledOnce();
    expect(screen.getByRole("menu")).toBeVisible();
    view.rerender(
      <MushafAyahSelectionBar
        {...base}
        language="ar"
        onCopy={copy}
        copying
        feedback="جارٍ النسخ"
        selection={{ key: "2:27", page: 5 }}
      />,
    );
    expect(screen.getByRole("menuitem", { name: "جارٍ النسخ" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getAllByRole("status").at(-1)).toHaveTextContent("جارٍ النسخ");
  });
  it("keeps study ayah actions in their own menu and includes Share only without a direct action", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <MushafAyahSelectionBar {...base} variant="menu" selection={{ key: "2:27", page: 5 }} />,
    );
    const trigger = screen.getByRole("button", { name: "Selected ayah options" });
    await user.click(trigger);
    expect(screen.getByRole("menuitem", { name: "Copy ayah" })).toBeVisible();
    expect(screen.getByRole("menuitem", { name: "Bookmark ayah" })).toBeVisible();
    expect(screen.getByRole("menuitem", { name: "Ayah details" })).toBeVisible();
    expect(screen.queryByRole("menuitem", { name: "Share ayah 2:27" })).not.toBeInTheDocument();
    expect(screen.queryByText("Selected ayah 2:27")).not.toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(trigger).toHaveFocus();
    rerender(<MushafAyahSelectionBar {...base} variant="menu" showShareInMenu selection={{ key: "2:27", page: 5 }} />);
    await user.click(trigger);
    expect(screen.getByRole("menuitem", { name: "Share ayah 2:27" })).toBeVisible();
  });
});
