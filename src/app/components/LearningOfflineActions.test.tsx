import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { LearningOfflineActions } from "./LearningOfflineActions";

it("does not announce offline readiness before the active verification job finishes", () => {
  const props = {
    language: "en" as const,
    resourceId: "dalil-al-mutamir:en" as const,
    status: { complete: true, available: true, savedFiles: 4, totalFiles: 4 },
    onSave: () => {},
    onCancel: () => {},
  };
  const job = { resourceId: "dalil-al-mutamir:en" as const, phase: "saving" as const, completed: 3, total: 4 };
  const view = render(<LearningOfflineActions {...props} job={job} />);
  expect(screen.queryByText("Available offline")).not.toBeInTheDocument();
  expect(screen.getByText("Saving book…")).toBeInTheDocument();
  view.rerender(<LearningOfflineActions {...props} job={{ ...job, phase: "ready", completed: 4 }} />);
  expect(screen.getByText("Available offline")).toBeInTheDocument();
});

it.each([
  [{ textSaved: true }, "Book text available offline"],
  [{ previousEdition: true as const }, "An earlier edition is saved on this device"],
  [{ textSaved: false }, "Partly saved on this device"],
])("explains which partial downloads can be read offline", (state, label) => {
  render(
    <LearningOfflineActions
      language="en"
      resourceId="dalil-al-mutamir"
      job={null}
      status={{ complete: false, available: true, savedFiles: 1, totalFiles: 3, ...state }}
      onSave={() => {}}
      onCancel={() => {}}
    />,
  );
  expect(screen.getByText(label)).toBeVisible();
  expect(screen.getByRole("button", { name: "Resume saving" })).toBeEnabled();
});

it("keeps the progress bar hidden during cache verification and starts from retained files", () => {
  const props = {
    language: "en" as const,
    resourceId: "dalil-al-mutamir" as const,
    status: { complete: false, available: true, savedFiles: 2, totalFiles: 4 },
    onSave: () => {},
    onCancel: () => {},
  };
  const job = { resourceId: props.resourceId, phase: "saving" as const, completed: 0, total: 4, checking: true };
  const view = render(<LearningOfflineActions {...props} job={job} />);
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  view.rerender(<LearningOfflineActions {...props} job={{ ...job, checking: false, completed: 2 }} />);
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "2");
});

it.each(["space", "storage"] as const)("explains %s failures while keeping resume available", (failure) => {
  render(
    <LearningOfflineActions
      language="en"
      resourceId="dalil-al-mutamir"
      status={{ complete: false, available: true, savedFiles: 1, totalFiles: 2 }}
      job={{ resourceId: "dalil-al-mutamir", phase: "failed", completed: 1, total: 2, failure }}
      onSave={() => {}}
      onCancel={() => {}}
    />,
  );
  expect(screen.getByRole("alert")).toHaveTextContent(
    failure === "space" ? "not enough space" : "Check storage access",
  );
  expect(screen.getByRole("button", { name: "Resume saving" })).toBeEnabled();
});
