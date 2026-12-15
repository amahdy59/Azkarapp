import type { AppStateSnapshot } from "../types";

/** An opaque ownership boundary; native presentation never receives account IDs. */
export async function counterOwnerScope(profile: AppStateSnapshot["profile"]): Promise<string> {
  const key = profile?.isGuest ? "guest" : profile?.accountUserId || "guest";
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return Array.from(new Uint8Array(hash), (value) => value.toString(16).padStart(2, "0")).join("");
}
