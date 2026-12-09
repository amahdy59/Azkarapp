/** Explicit instruction navigation scrolls only the owning pane, never ancestors or the document. */
export function focusWorshipInstruction(heading: HTMLElement | null, retainStepperFocus = false) {
  const ownedScroll = heading?.closest<HTMLElement>("[data-worship-scroll]");
  if (ownedScroll && heading) {
    const scrollOwner =
      getComputedStyle(ownedScroll).overflowY === "visible"
        ? (heading.closest<HTMLElement>(".app-screen-surface") ?? ownedScroll)
        : ownedScroll;
    const progress = ownedScroll.querySelector<HTMLElement>(".curriculum-step-header");
    const bounds = progress?.getBoundingClientRect();
    const pane = scrollOwner.getBoundingClientRect();
    const visible = bounds && bounds.height > 0;
    if (!retainStepperFocus || !visible || bounds.top < pane.top || bounds.bottom > pane.bottom)
      scrollOwner.scrollTop = 0;
    const target =
      retainStepperFocus && visible
        ? (progress?.querySelector<HTMLElement>('[aria-current="step"]') ?? heading)
        : heading;
    target.focus({ preventScroll: true });
    return;
  }
  const viewport = heading?.closest<HTMLElement>(".app-screen-surface");
  if (!heading || !viewport) return;
  const nav = viewport.querySelector<HTMLElement>(".worship-navigation");
  const clearance = (nav?.getBoundingClientRect().height ?? 0) + 12;
  const pane = viewport.getBoundingClientRect();
  const progress = viewport.querySelector<HTMLElement>(".curriculum-step-header");
  const progressBounds = progress?.getBoundingClientRect();
  const visibleProgress = progress && progressBounds && progressBounds.height > 0;
  const anchor = visibleProgress ? progress : heading;
  const anchorBounds = visibleProgress ? progressBounds : heading.getBoundingClientRect();
  const progressInView =
    visibleProgress && anchorBounds.top >= pane.top + clearance - 12 && anchorBounds.bottom <= pane.bottom;
  if (!progressInView) {
    const top = viewport.scrollTop + anchorBounds.top - pane.top;
    viewport.scrollTop = Math.max(0, top - clearance);
  }
  const target =
    retainStepperFocus && visibleProgress
      ? (anchor.querySelector<HTMLElement>('[aria-current="step"]') ?? heading)
      : heading;
  target.focus({ preventScroll: true });
}
