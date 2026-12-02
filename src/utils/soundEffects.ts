const SOUND_STORAGE_KEY = 'careeros_sound_enabled_v1';

let sharedAudioContext: AudioContext | null = null;
let lastClickPlayedAt = 0;
let lastSuccessPlayedAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      sharedAudioContext = new AudioCtx();
    }
    return sharedAudioContext;
  } catch {
    return null;
  }
}

export function readSoundEnabledPreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveSoundEnabledPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function scheduleSynth(fn: (ctx: AudioContext) => void): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const run = () => {
    try {
      fn(ctx);
    } catch {
      // Ignore Web Audio failures gracefully
    }
  };

  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(run)
      .catch(() => {
        // Autoplay policy blocked before user gesture
      });
  } else {
    run();
  }
}

/**
 * Crisp, soft tactile UI click (clearly audible, never harsh).
 */
export function playSubtleClick(enabled: boolean): void {
  if (!enabled) return;
  const nowMs = Date.now();
  if (nowMs - lastClickPlayedAt < 55) return;
  lastClickPlayedAt = nowMs;

  scheduleSynth((ctx) => {
    const start = ctx.currentTime + 0.005;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, start);
    osc.frequency.exponentialRampToValueAtTime(420, start + 0.055);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.15, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.068);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.08);
  });
}

/**
 * Warm two-note celestial chime for positive completions (choosing a career, completing a task, saving).
 */
export function playSubtleSuccess(enabled: boolean): void {
  if (!enabled) return;
  const nowMs = Date.now();
  if (nowMs - lastSuccessPlayedAt < 120) return;
  lastSuccessPlayedAt = nowMs;

  scheduleSynth((ctx) => {
    const notes: Array<{ freq: number; delay: number; duration: number; peak: number }> = [
      { freq: 523.25, delay: 0.005, duration: 0.13, peak: 0.15 }, // C5
      { freq: 659.25, delay: 0.085, duration: 0.19, peak: 0.17 }, // E5
      { freq: 783.99, delay: 0.165, duration: 0.22, peak: 0.12 }, // G5 soft shimmer
    ];

    for (const note of notes) {
      const start = ctx.currentTime + note.delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(note.peak, start + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + note.duration + 0.02);
    }
  });
}
