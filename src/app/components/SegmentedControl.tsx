import { handleRadioNavigation } from "./radioNavigation";
import { PILL_GROUP, PILL_OPTION } from "./ui/controlStyles";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { useId, type ReactNode } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: ReactNode;
  testId?: string;
}

/**
 * Mutually exclusive choice control with correct radio-group semantics.
 *
 * Owns radio semantics, direction-aware keyboard navigation and shared pill
 * paint. Callers supply layout through `className`/`itemClassName`.
 *
 * Per docs/agent/ACCESSIBILITY_REQUIREMENTS.md §9, mutually exclusive
 * appearance/mode choices must use radio-group semantics — not
 * role="group" + aria-pressed.
 */
const defaultItemClassName = (selected: boolean) =>
  `min-h-11 flex-1 rounded-lg py-2.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
    selected ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
  }`;

export function SegmentedControl<T extends string>({
  value,
  onChange,
  onReselect,
  options,
  direction,
  className = "",
  itemClassName,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  indicatorClassName = "bg-primary shadow-xs",
}: {
  value: T;
  onChange: (value: T) => void;
  /** Optional explicit application of an already-selected preference. */
  onReselect?: (value: T) => void;
  options: ReadonlyArray<SegmentedControlOption<T>>;
  direction: "ltr" | "rtl";
  className?: string;
  /** Per-item classes; receives selected state. Defaults to paired primary surface/ink tokens. */
  itemClassName?: (selected: boolean) => string;
  "aria-label": string;
  "aria-describedby"?: string;
  indicatorClassName?: string;
}) {
  const indicatorId = useId();
  const systemReducedMotion = useReducedMotion();
  const motionReduced =
    systemReducedMotion ||
    (typeof document !== "undefined" && document.documentElement.classList.contains("reduce-motion"));
  const resolveItemClass = itemClassName ?? defaultItemClassName;
  return (
    <LayoutGroup id={indicatorId}>
      <RadioGroupPrimitive.Root
        dir={direction}
        value={value}
        onValueChange={(next) => onChange(next as T)}
        className={`${PILL_GROUP} choice-pill-segments ${className}`}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
      >
        {options.map((option) => (
          <RadioGroupPrimitive.Item
            key={option.value}
            value={option.value}
            onClick={() => {
              if (option.value === value) onReselect?.(option.value);
            }}
            onKeyDownCapture={handleRadioNavigation}
            data-testid={option.testId}
            className={`${PILL_OPTION} relative isolate min-w-0 overflow-hidden focus-visible:ring-inset ${resolveItemClass(value === option.value)}`}
          >
            {value === option.value &&
              (motionReduced ? (
                <span
                  className={`surface-control-finish absolute inset-0 z-0 rounded-[inherit] ${indicatorClassName}`}
                  aria-hidden="true"
                />
              ) : (
                <motion.span
                  layoutId={`${indicatorId}-active-pill`}
                  className={`surface-control-finish absolute inset-0 z-0 rounded-[inherit] ${indicatorClassName}`}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  aria-hidden="true"
                />
              ))}
            <span className="relative z-10 flex min-w-0 flex-wrap items-center justify-center gap-2 [overflow-wrap:anywhere] [&>svg]:block [&>svg]:shrink-0">
              {option.label}
            </span>
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
    </LayoutGroup>
  );
}
