# Mushaf study page selector alignment — local 7 December 2026

## Approval and scope

The owner approves centering the existing page selector below the Arabic page frame in Translation and Tafsir split views, retaining ordinary Mushaf positioning and avoiding duplicate page identity in the mobile study sheet. No push is authorized. Preserve independent checkout changes, source text, navigation callbacks, footer height and keyboard behavior.

## Inspection and plan before editing

MushafDesktopFooter currently centers its single selector across the entire reader workspace. MushafPageViewer already observes source-page/rail/header geometry for fitting and header alignment. Reuse that observer to project the actual source-page center into the existing footer's coordinate system. Apply that coordinate only while an inline study panel is present; mobile sheets and ordinary/spread layouts retain existing CSS. Recalculate on study open/close even when source-page dimensions do not change. Verify both hosts/locales and rail docking/collapse, then retain actual screenshots and a scoped report.

## Acceptance and verification

The existing single page selector is within one CSS pixel of the Arabic page frame center in desktop Translation and Tafsir; it remains aligned after rail resize/state changes. Source identity and jump behavior stay intact. Ordinary Mushaf layout restores on close; mobile gains no duplicate selector. Run focused renderer/chrome/geometry units, typing/lint/format and relevant responsive study browser cases. This is a local layout correction; no release gate receipt or publication is implied by focused checks. Previously recorded whole-checkout gate failures remain in the connected-study report.

## Owner addition — bottom-left navigation help

During implementation the owner also requests the Mushaf navigation help at the physical bottom-left, aligned with reading content, with a compact refined appearance. Anchor the existing help group to the study panel’s left edge in split view and the existing reading-lane gutter otherwise, independently of interface direction. Keep the current localized text/icons and compact-width recovery. Verify physical-left alignment and a clear gap from the source-page selector; preserve the existing hidden help treatment for ordinary two-page spreads. No new controls, chrome height, source/state or navigation changes.
