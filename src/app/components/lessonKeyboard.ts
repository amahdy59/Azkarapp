/** Arrow navigation belongs to the focused lesson, never a native widget or overlay. */
export function lessonArrowDelta(event: KeyboardEvent, direction: "rtl" | "ltr", withinDialog = false): -1 | 1 | null {
  if (
    event.defaultPrevented ||
    event.repeat ||
    event.isComposing ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    !["ArrowLeft", "ArrowRight"].includes(event.key)
  )
    return null;
  const target = event.target instanceof Element ? event.target : null;
  if (
    target?.closest(
      'input, textarea, select, a, summary, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"], [role="slider"], [role="spinbutton"], [role="tablist"], [role="radiogroup"], [data-lesson-keyboard="ignore"]',
    )
  )
    return null;
  if (
    document.querySelector('[role="menu"], [role="listbox"]') ||
    (!withinDialog && document.querySelector('[role="dialog"], [role="alertdialog"]'))
  )
    return null;
  if (window.getSelection()?.isCollapsed === false) return null;
  return event.key === (direction === "rtl" ? "ArrowLeft" : "ArrowRight") ? 1 : -1;
}
