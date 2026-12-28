/** Short, optional success tone for answer feedback. It never blocks saving or reading. */
export function playQuizCorrectFeedback(): void {
  try {
    if (typeof window === "undefined") return;
<<<<<<< HEAD
    const AudioContextConstructor =
      window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
=======
    const AudioContextConstructor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
>>>>>>> codex/parallel-integration-20261227
    if (!AudioContextConstructor) return;
    const context = new AudioContextConstructor();
    const start = context.currentTime;
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, start);
    master.gain.exponentialRampToValueAtTime(0.18, start + 0.01);
    master.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
    master.connect(context.destination);
<<<<<<< HEAD
    for (const [frequency, offset] of [
      [523.25, 0],
      [659.25, 0.09],
    ] as const) {
=======
    for (const [frequency, offset] of [[523.25, 0], [659.25, 0.09]] as const) {
>>>>>>> codex/parallel-integration-20261227
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start + offset);
      oscillator.connect(master);
      oscillator.start(start + offset);
      oscillator.stop(start + offset + 0.2);
    }
    window.setTimeout(() => void context.close().catch(() => undefined), 500);
  } catch {
    // Audio is optional and must never interrupt answer persistence.
  }
}
