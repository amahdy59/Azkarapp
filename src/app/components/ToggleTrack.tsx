import "./toggle-track.css";

export function ToggleTrack({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="settings-toggle-track relative block h-[26px] w-11 shrink-0 rounded-full border-2 transition-colors duration-standard"
      data-checked={checked}
      style={{
        background: checked ? "var(--primary)" : "var(--card)",
        borderColor: checked ? "var(--primary)" : "var(--border-control)",
      }}
    >
      <span
        className="settings-toggle-thumb absolute top-0 h-[22px] w-[22px] rounded-full shadow-md"
        style={{
          insetInlineStart: 0,
          background: checked ? "var(--primary-foreground)" : "var(--foreground)",
        }}
      />
    </span>
  );
}
