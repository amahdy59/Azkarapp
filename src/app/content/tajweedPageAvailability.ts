declare const __TAJWEED_PAGES_ENABLED__: boolean;

/** Ordinary releases opt in only after the private service is verified live. */
export function fullPageTajweedAvailable(): boolean {
  return typeof __TAJWEED_PAGES_ENABLED__ !== "undefined" && __TAJWEED_PAGES_ENABLED__ === true;
}
