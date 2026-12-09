import type { AppLanguage, MushafPageTheme } from "../types";
import { t } from "../i18n";

/** Transient confirmation, never a theme picker or a focusable action. */
export function MushafThemeNotice({
  theme,
  language,
  open = true,
}: {
  theme: MushafPageTheme;
  language: AppLanguage;
  open?: boolean;
}) {
  const key =
    theme === "light"
      ? "themeLight"
      : theme === "midnight"
        ? "themeMidnight"
        : theme === "oled"
          ? "themeOled"
          : "themeDark";
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      data-testid="mushaf-theme-hud"
      data-notice-theme={theme}
      data-state={open ? "open" : "closed"}
      style={{ backgroundColor: "var(--mushaf-paper)", color: "var(--mushaf-ink)" }}
      className={`mushaf-theme-hud-surface theme-${theme}`}
    >
      <span aria-hidden="true" className="mushaf-theme-notice-swatch" />
      <span>{t(language, `mushaf.${key}`)}</span>
    </div>
  );
}
