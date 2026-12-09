import type { AppLanguage, ReminderSettings } from "./types";

export type ReminderAudioMode = NonNullable<ReminderSettings["audio"]>;

export function reminderAudioFile(language: AppLanguage, leadMinutes: number): string {
  return `prayer_${leadMinutes === 0 ? "now" : "soon"}_${language}.mp3`;
}

/** User-triggered preview and foreground browser delivery use the same bundled clip. */
export async function playReminderAudio(
  language: AppLanguage,
  leadMinutes: number,
  mode: ReminderAudioMode,
): Promise<boolean> {
  if (mode === "silent") return false;
  if (mode === "spoken") {
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/reminders/${reminderAudioFile(language, leadMinutes)}`);
    try {
      await audio.play();
      return true;
    } catch {
      return false;
    }
  }
  try {
    const context = new AudioContext();
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.value = 520;
    volume.gain.setValueAtTime(0.0001, context.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.07, context.currentTime + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.25);
    tone.connect(volume).connect(context.destination);
    tone.start();
    tone.stop(context.currentTime + 0.26);
    tone.addEventListener("ended", () => void context.close(), { once: true });
    return true;
  } catch {
    return false;
  }
}
