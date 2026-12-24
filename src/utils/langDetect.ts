// Narration language follows the TEXT, not the UI toggle. Arabic-script
// lesson/story bodies must be read with the Arabic voice (ElevenLabs Sarah
// with language_code=ar, fallback Hamed) even when the UI is in English —
// forcing language_code=en makes the reader pronounce Arabic as English.
import type { Lang } from '../types/models';

const ARABIC_RE = /[\u0600-\u06FF]/g;
const LATIN_RE = /[A-Za-z]/g;

export function detectTextLang(text: string, fallback: Lang = 'ar'): Lang {
  const arCount = text.match(ARABIC_RE)?.length ?? 0;
  const latinCount = text.match(LATIN_RE)?.length ?? 0;
  if (arCount === 0 && latinCount === 0) return fallback;
  if (arCount === 0) return 'en';
  if (latinCount === 0) return 'ar';
  // Mixed text: Arabic wins once it is a real share of the letters (e.g. an
  // English heading over an Arabic body, or «مثال: cat»); a lone Arabic word
  // inside an English sentence stays English.
  return arCount / (arCount + latinCount) >= 0.25 ? 'ar' : 'en';
}
