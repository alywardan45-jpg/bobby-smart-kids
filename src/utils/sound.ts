// Pure Web Audio API offline sound effects (no external audio files required)
let audioCtx: AudioContext | null = null;

const SOUND_MUTE_KEY = 'bobby-sound-muted';

function isSoundMuted(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(SOUND_MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function getSoundMuted(): boolean {
  return isSoundMuted();
}

export function setSoundMuted(muted: boolean): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SOUND_MUTE_KEY, muted ? '1' : '0');
    }
  } catch {
    // storage may be unavailable; mute only for this session
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

export function playTone(freq: number, duration = 0.12, type: OscillatorType = 'sine', volume = 0.08): void {
  if (isSoundMuted()) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore audio context failures on restricted browsers
  }
}

export function playSuccessChime(): void {
  playTone(523.25, 0.12, 'triangle', 0.08);
  setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.08), 90);
  setTimeout(() => playTone(783.99, 0.22, 'triangle', 0.09), 180);
}

export function playErrorSound(): void {
  playTone(260, 0.15, 'sawtooth', 0.05);
  setTimeout(() => playTone(200, 0.2, 'sawtooth', 0.05), 130);
}

export function playClickSound(): void {
  playTone(620, 0.05, 'sine', 0.04);
}

export function playPageTurnSound(): void {
  playTone(440, 0.06, 'sine', 0.05);
  setTimeout(() => playTone(560, 0.05, 'sine', 0.04), 60);
}
