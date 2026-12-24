// One-shot Bobby voice: speak a short line/word/question through the same
// ElevenLabs Narrator used for stories & lessons (Sarah + free fallback).
// Respects the persisted sound on/off toggle.
import { Narrator } from './narrator';
import { getSoundMuted } from './sound';
import { detectTextLang } from './langDetect';
import type { Lang } from '../types/models';

let shared: Narrator | null = null;

export function speakText(text: string, lang: Lang): boolean {
  if (!text.trim() || getSoundMuted()) return false;
  if (!shared) shared = new Narrator();
  shared.stop();
  shared.setLang(detectTextLang(text, lang));
  shared.play([{ text }], 0, 'all');
  return true;
}

export function stopSpeaking(): void {
  shared?.stop();
}
