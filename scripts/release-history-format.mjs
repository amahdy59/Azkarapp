/** Keep each language adjacent in the gzip payload while preserving every entry's position. */
export function packReleaseHistory(history) {
  return {
    ar: history.map((entry) => entry.ar),
    en: history.map((entry) => entry.en),
    releases: history.map((entry) => entry.release),
  };
}
