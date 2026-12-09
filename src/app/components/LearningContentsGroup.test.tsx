import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { LearningContentsGroup } from "./LearningContentsGroup";

it("keeps explicit disclosure control and opens a newly current stage", async () => {
  const { rerender } = render(
    <LearningContentsGroup title="Tawaf" current={false}>
      <li>
        <a href="#page-35">Chapter</a>
      </li>
    </LearningContentsGroup>,
  );
  const summary = screen.getByText("Tawaf");
  const disclosure = summary.closest("details")!;
  expect(disclosure.open).toBe(false);
  fireEvent.click(summary);
  await waitFor(() => expect(disclosure.open).toBe(true));
  fireEvent.click(summary);
  await waitFor(() => expect(disclosure.open).toBe(false));
  rerender(
    <LearningContentsGroup title="Tawaf" current>
      <li>
        <a href="#page-35">Chapter</a>
      </li>
    </LearningContentsGroup>,
  );
  expect(disclosure.open).toBe(true);
  expect(screen.getByRole("link", { name: "Chapter" })).toBeVisible();
});
