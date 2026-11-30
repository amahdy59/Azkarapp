import type { AudioStore } from "../audio/audioStore";

export const audioStoreAvailable = () => typeof window !== "undefined" && "caches" in window;
export const audioStreamingSupported = false;
export const streamAudioResponse = null;

export async function openAudioStore(name: string): Promise<AudioStore> {
  return caches.open(name);
}
export async function persistentAudioUrl(_url: string): Promise<string | null> {
  return null;
}
