# Mushaf edge chrome — approved local 6 December 2026

## Owner sidebar correction — 6 December 2026

### Approved final usability polish

The owner accepts the final recommendations: replace the external-link Float glyph with a panel-related glyph from the existing icon layer; use neutral utility borders/fills while retaining explicit pressed/expanded cues and gold Play; provide dismissible, hoverable tooltips on pointer hover and keyboard focus for collapsed actions. Reuse the installed Radix positioning/portal and opaque surface/safe-area contracts without dependencies or wrapper geometry changes. Preserve 44px targets, current action widths, both language directions, focus recovery, source text and zoom separation. The newer direction/keyboard phase remains authoritative for page arrows (left Next/right Previous); do not restore the superseded mapping. No commit, push, release-note change or deployment.

Plan: add a presentation-only shared tooltip around native controls without adding layout wrappers; protect portal contrast, collision bounds, hover persistence and Escape dismissal; wire localized sidebar explanations; replace the Float glyph and neutralize only presentation utilities; add unit/browser pointer, keyboard, geometry and opaque-surface regressions, capture screenshots and run the intact quality gate with exact limitations recorded.

Verification refinement: activating a control dismisses its tooltip and pointer focus does not immediately reopen it over an adjacent action while the rail changes size. Keyboard focus re-entry and pointer hover still reveal help. Keep the unforced pointer-hit regression; Windows WebKit exposed this interaction during verification.

The owner's consistency follow-up requires collapse/expand and Dock/Float to stay within the main-action column. Center their group on the same rail measure and use the same 8px horizontal inset as Play, Reading settings and Enlarge. Keep 44px minimum targets; collapsed utilities are each 44px wide. Verify containment in floating/docked/collapsed modes without enlarging the utility row beyond the main buttons.

The owner now explicitly approves Reading settings inside the sidebar instead of the header, including collapsed access. This supersedes the pending settings-relocation proposal below. Add a minimum 20px safe-area-aware internal inset at both docked ends (24px to the native action edges after control-group padding), retain the existing target/face dimensions, and show a Dock icon and a distinct Float icon in both expanded and collapsed states. Preserve all playback, bookmark, meanings, focus, More and enlargement actions. Work remains local: no commit, push, deployment or release-note changes.

Plan: reuse MushafChromeButton and the existing settings sheet callbacks in both reader hosts; move the single settings trigger to a persistent sidebar group above enlargement; retain icon-only collapsed access; add the missing expanded Dock/Float icon; update focused unit/browser checks for state, geometry, keyboard focus and unmodified scripture, then capture actual screenshots. Preserve independent continuous enlargement and collapse-width work.

## Authority and objective

The owner approves the reviewed desktop reader concept and explicitly selects applying it to the app. Keep the header at the top edge and page controls at the bottom edge, reclaim excess container spacing, and identify each displayed page independently. Subsequent owner corrections require canvas-edge Previous/Next, a floating tools surface, header Mushaf settings rather than global settings, no redundant top-left search, and easy collapse/expand and Floating/Docked choices. Keep explicit Play/Pause reachable even when tools collapse; retain the other existing tools. Search stays inside the existing index. This scope does not approve the separate compact audio mockup draft or change playback transport/ownership.

Preserve the current shared control geometry: 36px desktop text faces, 40px icon faces, 44px minimum targets, 14px corners, 56px ordinary desktop bars, and existing phone/tablet geometry and enlarged-text recovery. Preserve original Qur'an text, source fonts, fifteen-line slots, page pairing/order, offline state, bookmarks, progress, and audio ownership. Existing local-only restrictions remain: no commit, push, deployment, or release-note changes.

## Inspected implementation and plan

1. Reuse MushafReadingChrome, MushafToolRail, MushafPageViewer, and the existing index/settings primitives. Preserve the independent dirty checkout.
2. Keep ordinary header/footer in layout at the viewport edges; use existing button dimensions and full-width header space, with recovery for enlarged labels. Reserve canvas-edge space for stationary Previous/Next and keep scripture outside all control surfaces.
3. Remove the redundant top-left search and retain search inside the existing index. Connect header settings to the protected Mushaf sheet. Float the unchanged-width rail inside a 12px outside margin and omit duplicate navigation/settings. Native named controls expose expanded/pressed state, retain focus, and switch between floating and docked presentation. Visit-local state and stable reserved side clearance prevent scripture resizing/movement. Shared shell-fit and panel-inset metrics include the outside margin.
4. Keep explicit Play/Pause outside collapsible content, connected to the existing audio callback; unavailable recordings retain a disabled action with an honest explanation. Meanings, bookmark, focus, More, enlargement and contextual completion remain in the expanded rail.
5. Replace the combined range with one page-jump control per source page. Align controls with the measured canvases without changing the scripture fitter or source order. Keep jump/focus restoration in the existing protected index.
6. Test all menu states, persistent playback, stable canvas geometry, canvas arrows, page alignment, control sizes, local settings, keyboard/focus, RTL/LTR, short screens, themes/material fallbacks and narrow/enlarged recovery. Capture actual screenshots of floating, collapsed and docked states, run targeted checks and pnpm check.

## Acceptance and limitations

## Owner-approved enlargement follow-up

The owner's two screenshots request more top/bottom menu padding, the same physical canvas-edge Previous/Next actions in enlarged reading, removal of redundant footers and clearer enlarged-page composition. The owner explicitly confirms that side arrows turn **original Mushaf pages**, while controls for portions of the current page remain separate. Enlarged mode therefore uses one source page and a one-page step even when normal desktop presentation is a spread. Existing original source words/fonts, recording/controller boundaries and zoom return behavior remain authoritative.

Implementation: add 8px to the floating/docked rail's outer top/bottom padding without changing button geometry; reuse the native canvas-arrow component in normal/enlarged presentation; reserve text clearance; place explicitly labelled text-part actions/status in the existing zoom header only when multiple portions are needed; show source-page identity beside Page view; remove the redundant outer folio/footer and inline portion footer. Arrow Left/Right turn source pages; Page Up/Down and the labelled text-part actions change portions only. Keep page-turn motion off the enlarged text, preserve the chosen scale through source-page navigation, reset each new source page to its first part, and retain every word through portion traversal. Short/narrow/enlarged layouts must reflow controls and fit complete words without two-dimensional panning.

The proposal to move Reading settings into the side toolbar has **not** been approved; keep its current header entry pending the owner's choice. A later question about collapsed-menu width is also separate from this enlargement change; preserve source geometry until the owner decides.

Verification: targeted unit checks for separate callbacks/keyboard semantics/header navigation, complete word coverage/unchanged source layout on return, browser checks in both reader hosts (including desktop spread→one-page zoom), source boundaries, RTL/LTR, phone/tablet/desktop, 320px/200%, no redundant footer, clear page arrows and menu padding. Capture actual enlarged screenshots and run complete quality after the final source state.

**Verification pause:** while testing this follow-up, the shared inline reader files changed to continuous full-page scrolling and removed fitted text-part navigation. That conflicts with this chat's explicit owner selection. Preserve both sets of work and wait for the owner to choose the enlarged-reading contract before further shared-file edits. The [phase report](../reports/MUSHAF_EDGE_CHROME_LOCAL_2026_12_06_REPORT.md) records exact earlier passing checks, interrupted final verification and the preserved conflict snapshot. No publication is included.

Verify full source word coverage and fifteen slots per page, 36/40px faces inside 44px targets, 56px ordinary desktop bars at the outer top/bottom edges, no ordinary reading overflow, source-matched page buttons and no control/text intersection. Test both reader hosts and retain native scrolling when enlarged text/short viewports require it. Automated axe/geometry evidence supplements separate human assistive-technology and physical-device acceptance.

Accessibility references: [W3C focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), and [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). The repository's 44px target baseline remains stronger than the AA minimum.

## Owner scrollable enlargement correction — 6 December 2026

The latest owner screenshot explicitly supersedes the fitted-portion follow-up above for inline Mushaf enlargement. Remove the entire text-part bar, render every word of the current source page once in one native vertical scroll region, and retain surah, juz and page identity in compact existing chrome. Page arrows remain stationary and turn source pages; Page Up/Down and Home/End scroll the current page. Keep the existing Page view/100% reset, original source fonts/text/layout on return, offline and persistence owners, both hosts and independent pending work. Do not commit, push or deploy.

Plan: reuse the shared enlarged renderer with an explicit continuous mode used only by inline Mushaf reading; remove its unused header portal, retain page turns outside the scroll region, center the surah/juz context with narrow-screen reflow, constrain only an individually oversized word by width, update full-word/keyboard/browser regressions and inspect actual screenshots at phone/tablet/desktop and 320px/200%. Run focused checks and the intact complete quality gate.

Design basis: [WCAG Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) supports one-direction scrolling with complete lines visible after enlargement. This is a source-page reading view, not a promise that enlarged text fits simultaneously within the physical display.
