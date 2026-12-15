import type { CategoryId } from "../types";

export type CounterAudioScope = "masbaha" | "friday_salawat";

export type CounterAudioBinding =
  | { readonly zikrId: string; readonly category: CategoryId }
  | { readonly assetId: string; readonly category: CategoryId };

/**
 * Verified catalog links for the preset authentic azkar on the Masbaha screen.
 * Eight items reuse reviewed ALL_AZKAR assets (preserving word timings); the
 * ninth (auth_baqiyat_salihat) uses its standalone verified catalog asset.
 */
export const MASBAHA_AUDIO_LINKS: Readonly<Record<string, CounterAudioBinding>> = {
  auth_subhanallah_wabihamdihi: { zikrId: "m-hm-91", category: "morning" },
  auth_subhanallah_alazeem: { zikrId: "misc-ref-4", category: "miscellaneous" },
  auth_la_ilaha_illallah_wahdahu: { zikrId: "m-hm-93", category: "morning" },
  auth_la_hawla_wala_quwwata: { zikrId: "misc-ref-6", category: "miscellaneous" },
  auth_astaghfirullah_wa_atubu_ilaih: { zikrId: "m-hm-96", category: "morning" },
  auth_salawat_on_prophet: { zikrId: "m-hm-98", category: "morning" },
  auth_baqiyat_salihat: { assetId: "masbaha-baqiyat-salihat", category: "miscellaneous" },
  auth_subhanallah_adada_khalqihi: { zikrId: "m-hm-94", category: "morning" },
  auth_sayyid_al_istighfar: { zikrId: "m-hm-79", category: "morning" },
};

/**
 * Verified catalog links for Friday Salawat formulas whose wording matches
 * reviewed recordings. Unrecorded formulas remain text-only.
 */
export const SALAWAT_AUDIO_LINKS: Readonly<Record<string, CounterAudioBinding>> = {
  salawat_short: { zikrId: "m-hm-98", category: "morning" },
  salawat_ibrahimiyyah: { assetId: "salawat-ibrahimiyyah", category: "friday_kahf" },
};

export function getCounterAudioBinding(scope: CounterAudioScope, itemId: string): CounterAudioBinding | null {
  return scope === "masbaha" ? (MASBAHA_AUDIO_LINKS[itemId] ?? null) : (SALAWAT_AUDIO_LINKS[itemId] ?? null);
}

export function hasCounterAudio(scope: CounterAudioScope, itemId: string): boolean {
  return getCounterAudioBinding(scope, itemId) !== null;
}
