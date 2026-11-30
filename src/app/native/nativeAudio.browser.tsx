import type { ReactNode } from "react";
import type { AudioController } from "../audio/AudioProvider";

export const supportsNativeAudio = () => false;
export function NativeAudioProvider({
  children,
}: {
  children?: ReactNode;
  onControllerReady?: (controller: AudioController) => void;
  language?: "ar" | "en";
}) {
  return children;
}
