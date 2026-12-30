/** Keep each language adjacent in the gzip payload while preserving every entry's position. */
export function packReleaseHistory(history) {
  return {
    releases: history.map((entry) => entry.release),
    ar: history.map((entry) => entry.ar),
    en: history.map((entry) => entry.en),
  };
}
