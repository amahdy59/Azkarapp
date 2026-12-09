import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import {
  AudioWordEmphasisControl,
  DEFAULT_AUDIO_WORD_EMPHASIS,
  type AudioWordEmphasis,
} from "./AudioWordEmphasisControl";
import { t } from "../i18n";

describe("word emphasis choices", () => {
  for (const language of ["ar", "en"] as const) {
    it(`describes two keyboard-operable choices with high visibility as default (${language})`, async () => {
      function Options() {
        const [value, setValue] = useState<AudioWordEmphasis>(DEFAULT_AUDIO_WORD_EMPHASIS);
        return <AudioWordEmphasisControl language={language} value={value} onChange={setValue} />;
      }
      const user = userEvent.setup();
      const { container } = render(<Options />);
      const high = screen.getByRole("radio", { name: t(language, "audioPlayer.highVisibility"), exact: true });
      const calm = screen.getByRole("radio", { name: t(language, "audioPlayer.subtleHighlight"), exact: true });
      expect(high).toBeChecked();
      expect(high).toHaveAccessibleDescription(t(language, "audioPlayer.highVisibilityHint"));
      expect(calm).toHaveAccessibleDescription(t(language, "audioPlayer.subtleHighlightHint"));
      expect(container.querySelectorAll('[aria-hidden="true"] [data-word-preview-active]')).toHaveLength(2);
      await user.tab();
      expect(high).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(calm).toHaveFocus();
      expect(calm).toBeChecked();
      await user.click(high.closest("label")!);
      expect(high).toBeChecked();
    });
  }
});
