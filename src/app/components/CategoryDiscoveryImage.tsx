import "./category-photo-motion.css";
import { useState } from "react";
import type { CategoryId, ThemeMode } from "../types";
import photography from "../content/categoryPhotography.json";
const focalPoints: Partial<Record<CategoryId | "zikr_importance", string>> = {
  zikr_importance: "50% 20%",
  restroom: "50% 60%",
  morning: "50% 46%",
  evening: "50% 41%",
  before_sleep: "65% 62%",
  waking_up: "68% 38%",
  illness_ruqyah: "32% 59%",
  mosque: "50% 42%",
  after_prayer: "54% 43%",
  in_prayer: "48% 45%",
  home: "56% 47%",
  food_drink: "50% 58%",
  fasting_ramadan: "50% 59%",
  natural_events: "50% 43%",
  clothing: "50% 55%",
  friday_kahf: "50% 56%",
  miscellaneous: "54% 54%",
  travel: "50% 45%",
  social_community: "50% 53%",
  comprehensive_duas: "51% 46%",
  distress_anxiety: "50% 44%",
};
const sizes = "auto, (min-width: 1200px) 28vw, (min-width: 760px) 46vw, 96vw";
export function CategoryDiscoveryImage({
  category,
  imageClassName = "",
  themeMode = "light",
}: {
  category: CategoryId | "zikr_importance";
  imageClassName?: string;
  themeMode?: ThemeMode;
}) {
  const [failedSource, setFailedSource] = useState("");
  const hash = (photography.categories as Partial<Record<CategoryId | "zikr_importance", string>>)[category];
  if (!hash) return null;
  const mode = themeMode === "light" ? "light" : "dark";
  const base = `${photography.base}/${category}/${category}-${mode}-${hash}`;
  if (failedSource === base) return null;
  const widths = category === "zikr_importance" ? [...photography.widths, 1600] : photography.widths;
  const sources = (format: string) => widths.map((width) => `${base}-${width}.${format} ${width}w`).join(", ");
  return (
    <picture key={base} className="category-photo" data-testid="category-discovery-image" data-image-mode={mode}>
      <source type="image/avif" srcSet={sources("avif")} sizes={sizes} />
      <img
        src={`${base}-240.webp`}
        srcSet={sources("webp")}
        sizes={sizes}
        alt=""
        width={480}
        height={320}
        loading="lazy"
        decoding="async"
        className={`size-full object-cover ${imageClassName}`}
        style={{ objectPosition: focalPoints[category] ?? "50% 50%" }}
        onError={() => setFailedSource(base)}
      />
    </picture>
  );
}
