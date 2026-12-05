import type { Ref } from "react";
import { List, PanelLeftIcon } from "./icons";
import { Button } from "./ui/button";
import { learningT } from "../i18n/learning";
import type { AppLanguage } from "../types";

export function LearningContentsToggle({
  language,
  ready,
  expanded,
  controls,
  buttonRef,
  onToggle,
}: {
  language: AppLanguage;
  ready: boolean;
  expanded?: boolean;
  controls?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  onToggle: (opener: HTMLButtonElement) => void;
}) {
  const label = learningT(
    language,
    expanded === undefined ? "contents" : expanded ? "collapseContents" : "expandContents",
  );
  return (
    <Button
      ref={buttonRef}
      variant="outline"
      size="icon"
      className="learn-contents-toggle"
      aria-label={label}
      title={label}
      aria-controls={controls}
      aria-expanded={expanded}
      aria-haspopup={expanded === undefined ? "dialog" : undefined}
      disabled={!ready}
      onClick={(event) => onToggle(event.currentTarget)}
    >
      {expanded === undefined ? (
        <List aria-hidden="true" />
      ) : (
        <PanelLeftIcon className="learn-panel-icon" aria-hidden="true" />
      )}
    </Button>
  );
}
