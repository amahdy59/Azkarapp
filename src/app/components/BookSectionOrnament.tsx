/** Decorative geometry only: chapter wording remains selectable native text. */
export function BookSectionOrnament() {
  return (
    <svg
      className="book-section-ornament"
      viewBox="0 0 120 24"
      width="120"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 12h39m42 0h39M48 12l12-10 12 10-12 10Z" />
      <path d="m54 12 6-5 6 5-6 5Z" />
      <circle cx="43" cy="12" r="1.5" />
      <circle cx="77" cy="12" r="1.5" />
    </svg>
  );
}
