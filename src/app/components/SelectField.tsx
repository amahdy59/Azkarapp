import { useId } from "react";
import { FIELD_LABEL_CLASS } from "./FormField";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import "./select-field.css";

/** Labelled single selection; the owning screen supplies all state and options. */
export function SelectField<Value extends string>({
  label,
  hint,
  hideLabel = false,
  value,
  options,
  onChange,
  direction,
  contentClassName,
}: {
  label: string;
  hint?: string;
  hideLabel?: boolean;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onChange: (value: Value) => void;
  direction: "ltr" | "rtl";
  /** Opt-in surface treatment; shared portal, bounds and keyboard behavior remain. */
  contentClassName?: string;
}) {
  const id = useId();
  return (
    <div className="min-w-0 space-y-1.5">
      <label id={`${id}-label`} htmlFor={id} className={hideLabel ? "sr-only" : FIELD_LABEL_CLASS}>
        {label}
      </label>
      <Select
        value={value}
        dir={direction}
        onValueChange={(next) => {
          const option = options.find((item) => item.value === next);
          if (option) onChange(option.value);
        }}
      >
        <SelectTrigger
          id={id}
          data-selected-value={value}
          aria-labelledby={`${id}-label`}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="select-field-trigger"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className={contentClassName}>
          {options.map((option) => (
            <SelectItem data-option-value={option.value} key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint && (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
