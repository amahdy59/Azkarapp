import { act, fireEvent, render } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useLearningFlowPosition } from "./useLearningFlowPosition";
import { learningCatalogue } from "../learning/catalogue";

const resource = learningCatalogue("ar")[0]!;
const noop = () => undefined;
let frames: FrameRequestCallback[];
beforeEach(() => {
  frames = [];
  localStorage.removeItem("azkar.learning.v1");
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

function Reader({
  initial = "p-1",
  changed = noop,
  failed = noop,
}: {
  initial?: string;
  changed?: (id: string) => void;
  failed?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [unitId, setUnitId] = useState(initial);
  const onChange = useRef((id: string) => {
    changed(id);
    setUnitId(id);
  }).current;
  const active = useLearningFlowPosition(resource, unitId, ref, failed, onChange);
  return (
    <div ref={ref} data-testid="region" data-active={active}>
      <article data-learning-unit="p-1">
        <div className="learn-panel">
          <span className="learn-number">1</span>
          <p className="learn-text">Beginning</p>
        </div>
      </article>
      <article data-learning-unit="p-2">
        <div className="learn-panel">
          <p className="learn-text">Continuation</p>
          <div className="learn-meta">Source</div>
        </div>
      </article>
      <article data-learning-unit="p-3">
        <p>End</p>
      </article>
    </div>
  );
}
function geometry(region: HTMLElement) {
  Object.defineProperties(region, { clientHeight: { value: 100 }, scrollHeight: { value: 1500 } });
  region.getBoundingClientRect = () => ({ top: 0 }) as DOMRect;
  [...region.children].forEach((element, index) => {
    Object.defineProperty(element, "offsetHeight", { value: 500 });
    element.getBoundingClientRect = () => ({ top: index * 500 - region.scrollTop }) as DOMRect;
    element.querySelector<HTMLElement>(".learn-panel")?.setAttribute("data-panel", String(index));
    const panel = element.querySelector<HTMLElement>(".learn-panel");
    if (panel) panel.getBoundingClientRect = element.getBoundingClientRect;
  });
}
async function settle() {
  await act(async () => {
    await Promise.resolve();
  });
  act(() => {
    const pending = frames.splice(0);
    pending.forEach((callback) => callback(0));
  });
}
it("restores a source-local fraction without drift and keeps bookmarks", async () => {
  localStorage.setItem(
    "azkar.learning.v1",
    JSON.stringify({ [resource.id]: { position: { unitId: "p-2", offset: 0.5 }, bookmarks: ["p-1"] } }),
  );
  const changed = vi.fn();
  const view = render(<Reader initial="p-2" changed={changed} />);
  const region = view.getByTestId("region");
  geometry(region);
  await settle();
  expect(region.scrollTop).toBe(700);
  expect(changed).not.toHaveBeenCalled();
  view.unmount();
  expect(JSON.parse(localStorage.getItem("azkar.learning.v1")!)[resource.id]).toMatchObject({
    position: { unitId: "p-2", offset: 0.5 },
    bookmarks: ["p-1"],
  });
});
it("tracks a crossed source boundary without resetting scroll, then flushes the new location", async () => {
  const changed = vi.fn();
  const view = render(<Reader changed={changed} />);
  const region = view.getByTestId("region");
  geometry(region);
  await settle();
  region.scrollTop = 700;
  fireEvent.scroll(region);
  await settle();
  expect(changed).toHaveBeenCalledWith("p-2");
  expect(region.scrollTop).toBe(700);
  expect(region).toHaveAttribute("data-active", "p-2");
  view.unmount();
  expect(JSON.parse(localStorage.getItem("azkar.learning.v1")!)[resource.id].position).toEqual({
    unitId: "p-2",
    offset: 0.5,
  });
});
it("keeps an explicit source arrival exact while its complete beginning remains above in the same reader", async () => {
  const view = render(<Reader initial="p-2" />);
  const region = view.getByTestId("region");
  geometry(region);
  await settle();
  expect(region.scrollTop).toBe(488);
  expect(region.querySelectorAll("[data-learning-unit]")).toHaveLength(3);
  view.unmount();
});

it("keeps the last devotional location while reviewing endnotes", async () => {
  const view = render(<Reader />);
  const region = view.getByTestId("region");
  geometry(region);
  await settle();
  const notes = document.createElement("section");
  notes.className = "learn-endnotes";
  notes.getBoundingClientRect = () => ({ top: 1500 - region.scrollTop }) as DOMRect;
  region.append(notes);
  region.scrollTop = 1800;
  fireEvent.scroll(region);
  view.unmount();
  expect(JSON.parse(localStorage.getItem("azkar.learning.v1")!)[resource.id].position.unitId).toBe("p-1");
});
