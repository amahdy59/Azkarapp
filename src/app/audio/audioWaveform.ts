import { AUDIO_WAVEFORM_PACK_SHA } from "./audioWaveformPack";
import type { ResolvedAudioSegment } from "./audioTypes";
import { readOptionalAudioResource } from "./optionalAudioResource";
let packed: Record<string, string> = {};
let pending: Promise<void> | undefined;
export async function loadAudioWaveform(segment: ResolvedAudioSegment | null) {
  if (!segment || !/[?&]sha256=[a-f0-9]{64}(?:&|$)/.test(segment.url)) return null;
  if (getAudioWaveform(segment)) return getAudioWaveform(segment);
  pending ??= readOptionalAudioResource(AUDIO_WAVEFORM_PACK_SHA)
    .then((value) => {
      if (value && typeof value === "object" && !Array.isArray(value)) packed = value as Record<string, string>;
    })
    .catch(() => undefined)
    .finally(() => {
      pending = undefined;
    });
  await pending;
  return getAudioWaveform(segment);
}

/** The checksum binds peaks to exact approved bytes, even after an asset replacement. */
const decoded = new Map<string, readonly number[]>();
export function getAudioWaveform(segment: ResolvedAudioSegment | null): readonly number[] | null {
  if (!segment) return null;
  try {
    const checksum = new URL(segment.url).searchParams.get("sha256");
    if (!checksum) return null;
    const cached = decoded.get(checksum);
    if (cached) return cached;
    const encoded = packed[checksum];
    if (!encoded) return null;
    const values = Array.from(atob(encoded), (character) => character.charCodeAt(0));
    if (values.length !== 96) return null;
    if (decoded.size >= 8) decoded.delete(decoded.keys().next().value!);
    decoded.set(checksum, values);
    return values;
  } catch {
    return null;
  }
}
