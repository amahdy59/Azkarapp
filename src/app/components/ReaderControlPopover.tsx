import * as Popover from "@radix-ui/react-popover";
import type { ReactNode } from "react";
import { useSafeAreaCollisionPadding } from "../hooks/useSafeAreaCollisionPadding";
import { Button } from "./ui/button";
import "./overlay-surfaces.css";

export function ReaderControlPopover({
  label,
  trigger,
  children,
  direction,
  triggerClassName,
  triggerVariant = "outline",
  triggerActive = false,
}: {
  label: string;
  trigger: ReactNode;
  children: ReactNode;
  direction: "rtl" | "ltr";
  triggerClassName?: string;
  triggerVariant?: "outline" | "ghost";
  triggerActive?: boolean;
}) {
  const padding = useSafeAreaCollisionPadding();
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button
          variant={triggerVariant}
          title={label}
          aria-label={label}
          data-active={triggerActive || undefined}
          className={triggerClassName}
        >
          {trigger}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          data-dropdown-surface=""
          data-overlay-surface="contextual"
          dir={direction}
          aria-label={label}
          sideOffset={6}
          collisionPadding={padding}
          className="reader-control-popover nawawi-popover"
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
