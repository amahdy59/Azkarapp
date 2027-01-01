import "./card-action.css";
import { forwardRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";

export interface CardProps extends ComponentPropsWithoutRef<"section"> {
  /** Semantic element for the wrapper. Card adds no interactive semantics of its own. */
  as?: ElementType;
  /** Flat = bordered surface only, raised = default card elevation, overlay = sheet/dialog elevation. */
  elevation?: "flat" | "raised" | "overlay";
  padding?: "none" | "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
}

const ELEVATION_CLASS: Record<NonNullable<CardProps["elevation"]>, string> = {
  flat: "",
  raised: "shadow-raised",
  overlay: "shadow-overlay",
};

const PADDING_CLASS: Record<NonNullable<CardProps["padding"]>, string> = {
  none: "",
  sm: "p-3",
  md: "p-4.5",
  lg: "p-6",
};

/** Shared card surface: opaque bg-card, border, radius, and one of the three documented elevation levels. */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { as: Component = "div", elevation = "raised", padding = "md", className = "", children, ...rest },
  ref,
) {
  const actionable = Boolean(rest.onClick || Component === "button" || Component === "a");
  return (
    <Component
      ref={ref}
      data-material-card
      data-card-padding={padding}
      data-card-elevation={elevation}
      data-card-action={actionable || undefined}
      data-material-elevation={elevation}
      className={`min-w-0 surface-card-finish ${actionable ? "card-hover-surface" : ""} ${elevation === "overlay" ? "rounded-3xl" : "rounded-2xl"} border border-border/40 bg-card ${PADDING_CLASS[padding]} ${ELEVATION_CLASS[elevation]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Component>
  );
});
