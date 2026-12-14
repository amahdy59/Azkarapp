export const DEFAULT_MEDIA_ORIGIN = "https://media.wa-zaker.com";
export const LEGACY_MEDIA_ORIGIN = "https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev";

export function getMediaBaseUrl(): string {
  const url = import.meta.env.VITE_AUDIO_BASE_URL || DEFAULT_MEDIA_ORIGIN;
  return url.trim().replace(/\/+$/, "");
}
