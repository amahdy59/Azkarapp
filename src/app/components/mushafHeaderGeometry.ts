/** Project fitted source-page geometry into presentation-only header tracks. */
export function alignMushafHeader(paper: HTMLElement) {
  const header = paper.parentElement?.querySelector<HTMLElement>(".mushaf-desktop-header");
  const pages = Array.from(paper.querySelectorAll<HTMLElement>("[data-mushaf-page]"))
    .map((page) => page.getBoundingClientRect())
    .filter((box) => box.width > 0)
    .sort((a, b) => a.left - b.left);
  if (!header || pages.length === 0) return;

  const headerBox = header.getBoundingClientRect();
  const left = pages[0]!.left;
  const right = pages[pages.length - 1]!.right;
  const spread = pages.length > 1;
  const padding = parseFloat(getComputedStyle(header).paddingLeft) || 0;
  header.style.setProperty("--mushaf-header-reading-left", `${left - headerBox.left - padding}px`);
  header.style.setProperty("--mushaf-header-reading-width", `${right - left}px`);
  header.style.setProperty("--mushaf-header-page-gap", `${spread ? pages[1]!.left - pages[0]!.right : 0}px`);
  header.dataset.pageLayout = spread ? "spread" : "single";

  const actions = header.querySelector<HTMLElement>(".mushaf-header-actions")?.getBoundingClientRect();
  const studySlot = paper.parentElement?.querySelector<HTMLElement>(".mushaf-study-header-slot");
  const study = paper.querySelector<HTMLElement>(".mushaf-study");
  if (!studySlot) {
    // A spread's separate selectors have different border geometry from the
    // joined single-page capsule. Retain the actual ordinary chrome height
    // when study replaces its facing page, without changing the page fitter.
    header.style.setProperty("--mushaf-header-base-height", `${headerBox.height}px`);
  }
  if (studySlot && study) {
    const studyBox = study.getBoundingClientRect();
    const topBox = studySlot.parentElement!.getBoundingClientRect();
    let studyLeft = studyBox.left;
    let studyRight = studyBox.right;
    // Recover horizontally inside the same fixed bar; never add a header row.
    if (actions && studyLeft < actions.right + 8 && studyRight > actions.left - 8) {
      if (actions.left + actions.width / 2 < studyLeft + studyBox.width / 2) studyLeft = actions.right + 8;
      else studyRight = actions.left - 8;
    }
    studySlot.style.width = `${Math.max(0, studyRight - studyLeft)}px`;
    studySlot.style.marginLeft = `${studyLeft - topBox.left}px`;
  }
  const group = header.querySelector<HTMLElement>(".mushaf-location-group");
  if (!actions || !group) return;
  // Check desired page-anchored positions, independent of the current row.
  // Recovery keeps the same native buttons mounted and preserves focus.
  const groupWidth = group.getBoundingClientRect().width;
  const targets = spread
    ? Array.from(group.querySelectorAll("button")).map((button, index) => {
        const page = pages[pages.length - 1 - index]!;
        const half = button.getBoundingClientRect().width / 2;
        const center = (page.left + page.right) / 2;
        return { left: center - half, right: center + half };
      })
    : [{ left: (left + right - groupWidth) / 2, right: (left + right + groupWidth) / 2 }];
  header.dataset.locationRow = String(
    targets.some((target) => target.left < actions.right + 8 && target.right > actions.left - 8),
  );
  if (header.dataset.locationRow === "true") {
    const actionsAtLeft = actions.left + actions.width / 2 < headerBox.left + headerBox.width / 2;
    const availableLeft = actionsAtLeft ? actions.right + 8 : headerBox.left + padding;
    const availableRight = actionsAtLeft ? headerBox.right - padding : actions.left - 8;
    header.style.setProperty("--mushaf-header-reading-left", `${availableLeft - headerBox.left - padding}px`);
    header.style.setProperty("--mushaf-header-reading-width", `${Math.max(0, availableRight - availableLeft)}px`);
  }
}
