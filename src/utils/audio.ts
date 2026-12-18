// Synthesized Web Audio chimes and Web Speech API pronunciation helper.
// No external audio assets required.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay restrictions
    });
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine'
) {
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime + startOffset);

    gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + startOffset);
    osc.stop(ctx.currentTime + startOffset + duration + 0.02);
  } catch {
    // Ignore audio playback errors in restricted environments
  }
}

export function playCorrectChime(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Warm sleigh-bell-like major triad chime
  playTone(ctx, 659.25, 0, 0.22, 0.08, 'triangle'); // E5
  playTone(ctx, 987.77, 0.07, 0.28, 0.06, 'sine'); // B5
}

export function playIncorrectTone(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 293.66, 0, 0.16, 0.06, 'triangle'); // D4
  playTone(ctx, 246.94, 0.09, 0.24, 0.055, 'triangle'); // B3
}

export function playCompleteFanfare(enabled: boolean, percent: number): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes =
    percent >= 80
      ? [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
      : [440, 523.25, 659.25];
  notes.forEach((freq, idx) => {
    playTone(ctx, freq, idx * 0.09, 0.38, 0.07, 'triangle');
  });
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancellation errors
  }
}

export function speakEnglish(text: string, onDone?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onDone?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.88;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang === 'en-US' && !v.localService) ||
      voices.find((v) => v.lang.startsWith('en-GB')) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) {
      utterance.voice = preferred;
    }

    if (onDone) {
      let finished = false;
      const doneOnce = () => {
        if (finished) return;
        finished = true;
        onDone();
      };
      utterance.onend = doneOnce;
      utterance.onerror = doneOnce;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onDone?.();
    return false;
  }
}
