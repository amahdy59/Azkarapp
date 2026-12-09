import * as RadioGroup from "@radix-ui/react-radio-group";
import { useId } from "react";
import { ChoiceRadioItem } from "./ChoiceRadioItem";

/** Small, directly visible plan choices. The screen owns the draft and saving. */
export function ReadingPlanChoices<T extends string>({
  label,
  hint,
  value,
  options,
  direction,
  onChange,
}: {
  label: string;
  hint?: string;
  value: T;
  options: { value: T; label: string }[];
  direction: "rtl" | "ltr";
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0 space-y-2">
      <p id={`${id}-label`} className="text-sm font-bold">
        {label}
      </p>
      <RadioGroup.Root
        aria-labelledby={`${id}-label`}
        aria-describedby={hint ? `${id}-hint` : undefined}
        dir={direction}
        value={value}
        onValueChange={(next) => {
          const option = options.find((item) => item.value === next);
          if (option) onChange(option.value);
        }}
        className="reading-plan-choices"
      >
        {options.map((option) => (
          <ChoiceRadioItem key={option.value} value={option.value} className="reading-plan-choice">
            {option.label}
          </ChoiceRadioItem>
        ))}
      </RadioGroup.Root>
      {hint && (
        <p id={`${id}-hint`} className="text-sm leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
