export const termsUrl = (import.meta.env.VITE_TERMS_URL as string | undefined)?.trim() || "";
export const privacyUrl = (import.meta.env.VITE_PRIVACY_URL as string | undefined)?.trim() || "";

export function canSignIn(flags: { google: boolean; email: boolean; apple: boolean }) {
  return Boolean(termsUrl && privacyUrl) && Object.values(flags).some(Boolean);
}
