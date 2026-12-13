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
}: {
  label: string;
  trigger: ReactNode;
  children: ReactNode;
  direction: "rtl" | "ltr";
}) {
  const padding = useSafeAreaCollisionPadding();
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant="outline" title={label} aria-label={label}>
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
          className="nawawi-popover"
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
