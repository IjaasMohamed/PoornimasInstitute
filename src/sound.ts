import type { letters } from "./data";
declare const __AUDIO__: string[];
let context: AudioContext | undefined,
  player: AudioBufferSourceNode | undefined,
  token = 0;
export function silence() {
  token++;
  window.speechSynthesis?.cancel();
  player?.stop();
  player = undefined;
}
// Short non-musical bubble sound for a correct Brain Lab answer.
export async function bubble() {
  if (!window.AudioContext) return;
  const current = token;
  try {
    context ??= new AudioContext();
    await context.resume();
    if (current !== token) return;
    const osc = context.createOscillator(),
      volume = context.createGain(),
      t = context.currentTime;
    osc.frequency.setValueAtTime(380, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.13);
    volume.gain.setValueAtTime(0.0001, t);
    volume.gain.exponentialRampToValueAtTime(0.055, t + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    osc.connect(volume).connect(context.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  } catch {
    /* Visual feedback works even if audio is blocked. */
  }
}
export async function speak(card: (typeof letters)[number]) {
  silence();
  const current = token;
  const file = __AUDIO__.find((f) =>
    f.startsWith(String(card.i + 1).padStart(2, "0") + "."),
  );
  if (file && window.AudioContext) {
    try {
      context ??= new AudioContext();
      await context.resume();
      const response = await fetch("/audio/" + file);
      if (!response.ok) throw new Error("Unavailable");
      const audio = await context.decodeAudioData(await response.arrayBuffer());
      if (current !== token) return;
      player = context.createBufferSource();
      player.buffer = audio;
      player.connect(context.destination);
      player.start();
      return;
    } catch {
      /* Try the device's offline Sinhala voice instead. */
    }
  }
  if (current !== token) return;
  const voice = window.speechSynthesis
    ?.getVoices()
    .find((v) => v.localService && /^si($|[-_])/i.test(v.lang));
  if (voice) {
    const u = new SpeechSynthesisUtterance(card.letter + ". " + card.word);
    u.lang = voice.lang;
    u.rate = 0.78;
    u.voice = voice;
    window.speechSynthesis.speak(u);
  }
}
