import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "./ConfirmDialog";

describe("ConfirmDialog", () => {
  it("keeps an asynchronous failure visible and allows retry", async () => {
    const confirm = vi
      .fn()
      .mockRejectedValueOnce(new Error("Could not delete the account."))
      .mockResolvedValueOnce(undefined);
    render(
      <ConfirmDialog
        open
        title="Delete account"
        description="This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={confirm}
        onCancel={vi.fn()}
        destructive
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete the account");
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(confirm).toHaveBeenCalledTimes(2));
  });
});

it("returns to main content when the invoking control disappears", async () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    const [showTrigger, setShowTrigger] = useState(true);
    return (
      <main id="main-content" tabIndex={-1}>
        {showTrigger && <button onClick={() => setOpen(true)}>Remove item</button>}
        <button onClick={() => setShowTrigger(false)}>Hide trigger</button>
        <ConfirmDialog
          open={open}
          title="Confirm"
          description="Remove item?"
          confirmLabel="Remove"
          cancelLabel="Cancel"
          onConfirm={() => {}}
          onCancel={() => setOpen(false)}
        />
      </main>
    );
  }
  render(<Harness />);
  const trigger = screen.getByRole("button", { name: "Remove item" });
  trigger.focus();
  fireEvent.click(trigger);
  await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
  fireEvent.click(screen.getByRole("button", { name: "Hide trigger", hidden: true }));
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  await waitFor(() => expect(document.getElementById("main-content")).toHaveFocus());
});
