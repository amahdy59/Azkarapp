import { ALL_AZKAR } from "../content/azkarCore";
import type { AppLanguage, ZikrAudioMode } from "../types";
import type { AudioPreferences, PlaybackEntry, PlaybackPlan } from "./audioTypes";
import { buildPlaybackPlan } from "./buildPlaybackPlan";
import { getCounterAudioBinding, type CounterAudioScope } from "./counterAudioLinks";
import { resolveAudioAssetById } from "./resolveAudioAsset";

const createScopedPlanId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `counter-audio-${Date.now()}-${Math.random().toString(36).slice(2)}`;

/**
 * Dynamically imported builder for Masbaha and Friday Salawat recitation plans.
 * Marks context.purpose = "learning" so devotional routine progress is never mutated.
 */
export function buildCounterPlaybackPlan({
  scope,
  itemId,
  titleArabic,
  titleEnglish,
  preferences,
  audioLanguage = "ar",
}: {
  scope: CounterAudioScope;
  itemId: string;
  titleArabic: string;
  titleEnglish: string;
  preferences?: AudioPreferences;
  audioLanguage?: AppLanguage;
}): PlaybackPlan | null {
  const binding = getCounterAudioBinding(scope, itemId);
  if (!binding) return null;

  if ("zikrId" in binding) {
    const zikr = ALL_AZKAR.find((item) => item.id === binding.zikrId);
    if (!zikr) return null;
    const plan = buildPlaybackPlan({
      zikrs: [zikr],
      context: {
        category: zikr.category,
        routineMode: "complete",
        source: "single",
        purpose: "learning",
        subCategory: scope,
      },
      mode: "play-once",
      preferences,
      audioLanguage,
    });
    return plan.entries.length > 0 ? plan : null;
  }

  const resolution = resolveAudioAssetById(binding.assetId);
  if (!resolution || resolution.availableVoiceIds.length === 0) return null;

  const supportedModes: ZikrAudioMode[] = ["play-once"];
  Object.freeze(supportedModes);
  const entry: PlaybackEntry = Object.freeze({
    entryId: `${scope}:${itemId}`,
    zikrId: binding.assetId,
    canonicalKey: binding.assetId,
    audioAssetId: binding.assetId,
    titleArabic,
    titleEnglish,
    arabicText: resolution.asset.canonicalArabicText,
    contentKind: resolution.asset.contentKind,
    repetitions: 1,
    prescribedRepetitions: 1,
    embeddedRepetitions: 1,
    repetitionUnit: "zikr",
    playbackMode: "play-once",
    supportedModes,
    defaultVoiceId: resolution.asset.defaultVoiceId,
    segmentsByVoice: Object.freeze(
      Object.fromEntries(
        Object.entries(resolution.segmentsByVoice).map(([voiceId, segments]) => [
          voiceId,
          Object.freeze([...segments]),
        ]),
      ),
    ),
    availableVoiceIds: Object.freeze([...resolution.availableVoiceIds]),
  });

  const plan: PlaybackPlan = Object.freeze({
    id: createScopedPlanId(),
    context: Object.freeze({
      category: binding.category,
      routineMode: "complete",
      source: "single",
      purpose: "learning",
      subCategory: scope,
    }),
    entries: Object.freeze([entry]),
    createdAt: Date.now(),
  });
  return plan;
}
