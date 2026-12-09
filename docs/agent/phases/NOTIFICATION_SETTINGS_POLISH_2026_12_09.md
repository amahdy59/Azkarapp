# Notification settings polish and complete first-use selection

## Approved scope

On 9 December 2026 the owner approved the navy-and-gold preview and requested implementation. Show a compact upcoming reminder and editable location row, summarize prayer selections behind Customize, highlight selected prayer choices, and provide Select all reminders / Deselect all. New-reader onboarding selects all ten reminder categories and all five prayers. Show the before-Fajr choice directly during setup. This approval supersedes the earlier default-off first-use decisions for pre-Fajr dua, Friday salawat and fasting preparation.

## Boundaries

The owner further requested a modern time picker and complete underlying enabled defaults. DEFAULT_APP_STATE and missing reminder values now select every category, as does new-reader setup. Explicit stored false values retain their meaning. Use a shared protected ResponsiveSheet and Select controls for hour, minute and AM/PM, with draft changes applied only on Set time. Existing saved choices pass through the existing normalization and merge owners. Bulk selection preserves times, lead time, audio and completion suppression. Permission requests remain gesture-owned and enabling requires granted permission. Reviewed reminder text, source previews, prayer calculations and fasting eligibility retain their existing owners.

## Verification

Update focused unit tests for new defaults, bulk selection, permission and the prayer disclosure. Exercise persistence, Arabic/English, keyboard disclosure, all five prayers and reflow at phone, tablet, desktop and 320px with 200% text. Run the repository check and record exact results and release blockers in the phase report.
