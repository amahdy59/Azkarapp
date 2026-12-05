# Local overlay interaction stability — 4 December 2026

## Objective and authorization

The owner reports disappearing menus/modals on internal clicks or option hover, and volume controls disappearing when used. Repair and verify locally. No commit, push or deployment is part of this request. Preserve all independent dirty work and existing content/state contracts.

## Inspection and plan before editing

AudioVolumeControl and expanded AudioOptionsSurface use Radix Popover; compact audio options use the shared Modal. Select, DropdownMenu, Dialog and Vaul resolve dismissable-layer 1.1.5/focus-scope 1.1.2, while Popover 1.1.23 resolves separate 1.1.19/1.1.16 instances. Their separate layer/focus registries cannot coordinate nested portals.

1. Add real-browser regressions covering compact modal and expanded popup, internal option hover/selection, pointer volume adjustment, mute, keyboard adjustment, one-layer Escape and focus return.
2. Reproduce on the current dependency graph, then pin the existing Popover dependency to the compatible release using the same layer/focus versions. Add no dependency or replacement primitive; keep modality, protected portal surfaces and outside dismissal.
3. Run Arabic/English, narrow/enlarged, phone/tablet/desktop, Glass/solid and three-engine checks, focused unit tests, static checks and the complete non-browser gate/Pages build. Record exact results without repairing unrelated failures or weakening gates.
4. Capture actual screenshots and produce the phase report with remaining acceptance limits.

Browser follow-up found inconsistent native Home/End behavior for the vertical RTL range in WebKit. Add explicit 0/1 endpoint handling through the existing controller and unit/browser assertions; preserve native arrow/pointer behavior. Use the existing deterministic media helper for presentation fixtures so remote media failure cannot switch their layout. The owner's subsequent centered-text request is scoped separately in `AUDIO_TEXT_CENTERING_LOCAL_2026_12_04.md`; verify the combined local snapshot without publishing.
