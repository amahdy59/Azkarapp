import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CategoryDiscoveryImage } from "./CategoryDiscoveryImage";
import { CategoryCard } from "./CategoryCard";
import photography from "../content/categoryPhotography.json";

describe("category photography", () => {
  it.each(["home", "mosque", "natural_events", "social_community"] as const)(
    "uses the replacement pair for %s and preserves its dark identity in Midnight",
    (category) => {
      const view = render(<CategoryDiscoveryImage category={category} themeMode="light" />);
      const identity = photography.categories[category];
      expect(view.container.querySelector("img")?.src).toContain(`${category}-light-${identity}-240.webp`);
      view.rerender(<CategoryDiscoveryImage category={category} themeMode="dark" />);
      const source = view.container.querySelector("img")?.src;
      expect(source).toContain(`${category}-dark-${identity}-240.webp`);
      view.rerender(<CategoryDiscoveryImage category={category} themeMode="midnight" />);
      expect(view.container.querySelector("img")?.src).toBe(source);
    },
  );
  it("switches to the matching dark photograph and shares it with Midnight", () => {
    const view = render(<CategoryDiscoveryImage category="mosque" themeMode="light" />);
    const image = () => view.container.querySelector("img")!;
    expect(image().src).toContain("mosque-light-");
    expect(view.container.querySelector("source")?.getAttribute("type")).toBe("image/avif");
    expect(image().srcset).toContain("960w");
    expect(image().getAttribute("sizes")).toContain("auto");
    view.rerender(<CategoryDiscoveryImage category="mosque" themeMode="dark" />);
    const dark = image().src;
    expect(dark).toContain("mosque-dark-");
    view.rerender(<CategoryDiscoveryImage category="mosque" themeMode="midnight" />);
    expect(image().src).toBe(dark);
  });
  it("renders no image source when disabled and loads Purification when enabled", () => {
    const view = render(
      <CategoryCard
        id="mosque"
        title="Mosque"
        icon="building"
        direction="ltr"
        totalCount={4}
        ariaLabel="Mosque"
        onClick={() => {}}
      />,
    );
    expect(view.container.querySelector("picture, img, source")).toBeNull();
    expect(screen.getByRole("button", { name: "Mosque" })).toBeVisible();
    view.rerender(<CategoryDiscoveryImage category="restroom" />);
    expect(view.container.querySelector("img")?.src).toContain("restroom-light-");
  });
  it("recovers to text-only when media fails and retries on a different theme source", () => {
    const view = render(<CategoryDiscoveryImage category="mosque" />);
    fireEvent.error(view.container.querySelector("img")!);
    expect(view.container.querySelector("picture")).toBeNull();
    view.rerender(<CategoryDiscoveryImage category="mosque" themeMode="dark" />);
    expect(view.container.querySelector("img")?.src).toContain("mosque-dark-");
  });
});
