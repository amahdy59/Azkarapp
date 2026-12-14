/** Reader shortcuts must yield to native widgets, overlays and browser commands. */
export function isMushafShortcutBlocked(event: KeyboardEvent, root: HTMLElement | null): boolean {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return true;
  const target = event.target instanceof Element ? event.target : null;
  if (target && target !== document.body && target.id !== "main-content" && !root?.contains(target)) return true;
  if (
    event.key === "Escape" &&
    target
      ?.getAttribute("aria-describedby")
      ?.split(/\s+/)
      .some((id) => document.getElementById(id)?.getAttribute("role") === "tooltip")
  )
    return true;
  if (document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]')) return true;
  return Boolean(
    target?.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"], [role="slider"], [role="spinbutton"], [role="tablist"], [role="radiogroup"], .quran-meaning-text, .mushaf-study, .mushaf-study-header',
    ),
  );
}

/** Keep scroll keys on the enlarged source page even after a chrome button was used. */
export function scrollEnlargedMushaf(event: KeyboardEvent, root: HTMLElement | null): boolean {
  if (!["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) return false;
  const region = root?.querySelector<HTMLElement>('[data-quran-inline-zoom][data-continuous="true"]');
  if (!region) return false;
  // Inside the region, leave scrolling to the browser.
  if (event.target instanceof Node && region.contains(event.target)) return true;
  event.preventDefault();
  const step = event.key.startsWith("Page") ? region.clientHeight * 0.9 : 40;
  const top =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? region.scrollHeight
        : region.scrollTop + (event.key === "ArrowUp" || event.key === "PageUp" ? -step : step);
  region.scrollTo({ top, behavior: "instant" });
  region.focus({ preventScroll: true });
  return true;
}
