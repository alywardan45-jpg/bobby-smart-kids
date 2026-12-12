// Narration engine — sentence-chunked Web Speech Synthesis with karaoke word
// highlighting and automatic page chaining. Pure client-side, zero network.
// Replaces the old double-audio bug (wav chime + TTS speaking simultaneously).

export type NarratorState = 'idle' | 'playing' | 'paused' | 'unsupported';

export interface NarrationPage {
  text: string;
}

export interface NarratorHandlers {
  /** Fired when narration moves to a new page (flat index across the story). */
  onPageChange?: (pageIndex: number) => void;
  /** Fired on word boundaries with the page-level char offset of the word start. */
  onWord?: (pageIndex: number, charStart: number) => void;
  onState?: (state: NarratorState) => void;
  /** Fired when the queued narration fully completes. */
  onFinish?: () => void;
}

interface Sentence {
  text: string;
  /** char offset of this sentence inside the full page text */
  offset: number;
}

function splitSentences(text: string): Sentence[] {
  const out: Sentence[] = [];
  const re = /[^.!?؟…۔\n]+[.!?؟…۔]*[\s]*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const chunk = m[0];
    if (chunk.trim().length === 0) continue;
    out.push({ text: chunk.trim(), offset: m.index });
  }
  if (out.length === 0 && text.trim().length > 0) {
    out.push({ text: text.trim(), offset: 0 });
  }
  return out;
}

function pickVoice(langTag: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const base = langTag.split('-')[0].toLowerCase();
  const exact = voices.find((v) => v.lang.toLowerCase().replace('_', '-') === langTag.toLowerCase());
  const sameLang = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(base));
  // Prefer network/high-quality Arabic voices when present (e.g. "Google", "Hamed", "Zariyah", "Hoda")
  const ranked = (list: SpeechSynthesisVoice[]) =>
    list.sort((a, b) => {
      const score = (v: SpeechSynthesisVoice) =>
        (/google|majed|hamed|zariyah|hoda|laila|maged|female/i.test(v.name) ? 1 : 0) +
        (/ar-(SA|EG)/i.test(v.lang) ? 1 : 0);
      return score(b) - score(a);
    });
  if (exact) return exact;
  const candidates = ranked([...sameLang]);
  return candidates[0] ?? null;
}

export class Narrator {
  private pages: NarrationPage[] = [];
  private pageIdx = 0;
  private sentenceIdx = 0;
  private sentences: Sentence[] = [];
  private mode: 'page' | 'all' = 'page';
  private state: NarratorState = 'idle';
  private stopped = false;
  /** bumped on every play()/stop() so callbacks from cancelled utterances are ignored */
  private generation = 0;
  private rate = 1;
  private volume = 0.9;
  private lang = 'ar-SA';
  private voice: SpeechSynthesisVoice | null = null;
  private voicesReady = false;
  private readonly handlers: NarratorHandlers;

  constructor(handlers: NarratorHandlers = {}) {
    this.handlers = handlers;
    if (!Narrator.isSupported()) {
      this.setState('unsupported');
      return;
    }
    // Chrome loads voices asynchronously — refresh when they arrive.
    const refresh = () => {
      this.voicesReady = window.speechSynthesis.getVoices().length > 0;
      this.voice = pickVoice(this.lang);
    };
    refresh();
    if (!this.voicesReady) {
      window.speechSynthesis.addEventListener('voiceschanged', refresh, { once: true });
    }
  }

  static isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  setLang(lang: 'ar' | 'en'): void {
    this.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    this.voice = pickVoice(this.lang);
  }

  setRate(rate: number): void {
    this.rate = Math.min(2, Math.max(0.5, rate));
  }

  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
  }

  getState(): NarratorState {
    return this.state;
  }

  private setState(next: NarratorState): void {
    if (this.state === next) return;
    this.state = next;
    this.handlers.onState?.(next);
  }

  private preparePage(idx: number): void {
    const page = this.pages[idx];
    this.sentences = page ? splitSentences(page.text) : [];
    this.sentenceIdx = 0;
  }

  /**
   * Narrate starting at `startPage`.
   * mode='page' narrates only that page, mode='all' chains through every page.
   */
  play(pages: NarrationPage[], startPage = 0, mode: 'page' | 'all' = 'page'): void {
    if (!Narrator.isSupported() || pages.length === 0) {
      this.setState(Narrator.isSupported() ? 'idle' : 'unsupported');
      return;
    }
    this.stopInternal(false);
    this.stopped = false;
    this.generation += 1;
    this.pages = pages;
    this.mode = mode;
    this.pageIdx = Math.min(Math.max(0, startPage), pages.length - 1);
    this.preparePage(this.pageIdx);
    this.handlers.onPageChange?.(this.pageIdx);
    this.setState('playing');
    this.speakCurrent();
  }

  pause(): void {
    if (!Narrator.isSupported() || this.state !== 'playing') return;
    window.speechSynthesis.pause();
    this.setState('paused');
  }

  resume(): void {
    if (!Narrator.isSupported() || this.state !== 'paused') return;
    window.speechSynthesis.resume();
    this.setState('playing');
  }

  togglePause(): void {
    if (this.state === 'playing') this.pause();
    else if (this.state === 'paused') this.resume();
  }

  stop(): void {
    this.stopInternal(true);
    if (this.state !== 'unsupported') {
      this.setState('idle');
    }
  }

  private stopInternal(clearHandlers: boolean): void {
    this.stopped = true;
    if (!Narrator.isSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore cancel failures
    }
    if (clearHandlers) {
      // drop pending callbacks from cancelled utterances
      this.sentences = [];
    }
  }

  private speakCurrent(): void {
    if (this.stopped || !Narrator.isSupported()) return;
    const gen = this.generation;
    if (this.sentenceIdx >= this.sentences.length) {
      if (this.mode === 'all' && this.pageIdx + 1 < this.pages.length) {
        this.pageIdx += 1;
        this.preparePage(this.pageIdx);
        this.handlers.onPageChange?.(this.pageIdx);
        // natural pause between pages so the page transition feels deliberate
        window.setTimeout(() => {
          if (!this.stopped) this.speakCurrent();
        }, 400);
      } else {
        this.setState('idle');
        this.handlers.onFinish?.();
      }
      return;
    }

    const synth = window.speechSynthesis;
    if (!this.voice) this.voice = pickVoice(this.lang);
    const sentence = this.sentences[this.sentenceIdx];
    const utter = new SpeechSynthesisUtterance(sentence.text);
    utter.lang = this.lang;
    if (this.voice) utter.voice = this.voice;
    utter.rate = this.rate;
    utter.volume = this.volume;
    utter.pitch = 1.05;

    utter.onboundary = (ev: SpeechSynthesisEvent) => {
      if (this.stopped || gen !== this.generation) return;
      if (typeof ev.name === 'string' && ev.name && ev.name !== 'word') return;
      const absStart = sentence.offset + ev.charIndex;
      this.handlers.onWord?.(this.pageIdx, absStart);
    };
    utter.onend = () => {
      if (this.stopped || gen !== this.generation) return;
      this.sentenceIdx += 1;
      this.speakCurrent();
    };
    utter.onerror = () => {
      if (this.stopped || gen !== this.generation) return;
      this.sentenceIdx += 1;
      this.speakCurrent();
    };

    synth.speak(utter);
  }
}
