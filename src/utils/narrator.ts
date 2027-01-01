// Narration engine — ElevenLabs text-to-speech via our backend (server/),
// sentence-chunked with prefetching, page chaining, pause/resume/stop/replay
// and approximate word highlighting driven by playback time.
// The same ElevenLabs voice narrates in Arabic and English; the API key
// never reaches the browser (see src/integrations/elevenlabs/client.ts).

import { fetchSpeechAudio, prefetchSpeech, voiceErrorMessage } from '../integrations/elevenlabs/client';
import type { Lang } from '../types/models';
import { detectTextLang } from './langDetect';

export type NarratorState = 'idle' | 'loading' | 'playing' | 'paused' | 'error' | 'unsupported';

export interface NarrationPage {
  text: string;
  /** Pre-generated narration file for the whole page; preferred over TTS. */
  audioUrl?: string;
}

export interface NarratorHandlers {
  onPageChange?: (pageIndex: number) => void;
  onWord?: (pageIndex: number, charStart: number) => void;
  onState?: (state: NarratorState) => void;
  onFinish?: () => void;
  onError?: (message: string) => void;
}

interface Sentence {
  text: string;
  offset: number;
}

export function splitSentences(text: string): Sentence[] {
  const out: Sentence[] = [];
  const re = /[^.!?؟…۔\n]+[.!?؟…۔]*[\s]*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m[0].trim().length === 0) continue;
    out.push({ text: m[0].trim(), offset: m.index });
  }
  if (out.length === 0 && text.trim().length > 0) out.push({ text: text.trim(), offset: 0 });
  return out;
}

export class Narrator {
  private pages: NarrationPage[] = [];
  private pageIdx = 0;
  private sentenceIdx = 0;
  private sentences: Sentence[] = [];
  private mode: 'page' | 'all' = 'page';
  private state: NarratorState = 'idle';
  private generation = 0;
  private rate = 1;
  private volume = 0.9;
  private lang: Lang = 'ar';
  private audio: HTMLAudioElement | null = null;
  private objectUrl = '';
  private wordTimer: number | null = null;
  private wholePageFile = false;
  private lastPlay: { pages: NarrationPage[]; startPage: number; mode: 'page' | 'all' } | null = null;
  private readonly handlers: NarratorHandlers;

  constructor(handlers: NarratorHandlers = {}) {
    this.handlers = handlers;
    if (!Narrator.isSupported()) this.setState('unsupported');
  }

  static isSupported(): boolean {
    return typeof window !== 'undefined' && typeof Audio !== 'undefined' && typeof fetch !== 'undefined';
  }

  setLang(lang: Lang): void {
    this.lang = lang;
  }

  setRate(rate: number): void {
    this.rate = Math.min(1.3, Math.max(0.7, rate));
  }

  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
    if (this.audio) this.audio.volume = this.volume;
  }

  getState(): NarratorState {
    return this.state;
  }

  private setState(next: NarratorState): void {
    if (this.state === next) return;
    this.state = next;
    this.handlers.onState?.(next);
  }

  private speed(): number {
    return Math.min(1.2, Math.max(0.7, 0.95 * this.rate));
  }

  play(pages: NarrationPage[], startPage = 0, mode: 'page' | 'all' = 'page'): void {
    if (!Narrator.isSupported() || pages.length === 0) {
      this.setState(Narrator.isSupported() ? 'idle' : 'unsupported');
      return;
    }
    this.lastPlay = { pages, startPage, mode };
    this.generation += 1;
    this.teardownAudio();
    this.pages = pages;
    this.mode = mode;
    this.pageIdx = Math.min(Math.max(0, startPage), pages.length - 1);
    this.preparePage(this.pageIdx);
    this.handlers.onPageChange?.(this.pageIdx);
    void this.speakCurrent(this.generation);
  }

  replay(): void {
    if (this.lastPlay) this.play(this.lastPlay.pages, this.lastPlay.startPage, this.lastPlay.mode);
  }

  pause(): void {
    if (this.state !== 'playing' || !this.audio) return;
    this.audio.pause();
    this.clearWordTimer();
    this.setState('paused');
  }

  resume(): void {
    if (this.state !== 'paused' || !this.audio) return;
    void this.audio.play().catch(() => undefined);
    this.startWordTimer(this.generation);
    this.setState('playing');
  }

  togglePause(): void {
    if (this.state === 'playing') this.pause();
    else if (this.state === 'paused') this.resume();
  }

  stop(): void {
    this.generation += 1;
    this.teardownAudio();
    if (this.state !== 'unsupported') this.setState('idle');
  }

  private preparePage(idx: number): void {
    const page = this.pages[idx];
    this.sentences = page ? splitSentences(page.text) : [];
    this.sentenceIdx = 0;
  }

  private teardownAudio(): void {
    this.clearWordTimer();
    if (this.audio) {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio = null;
    }
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = '';
    }
  }

  private clearWordTimer(): void {
    if (this.wordTimer !== null) {
      window.clearInterval(this.wordTimer);
      this.wordTimer = null;
    }
  }

  private startWordTimer(gen: number): void {
    this.clearWordTimer();
    const sentence = this.wholePageFile
      ? { text: this.pages[this.pageIdx]?.text ?? '', offset: 0 }
      : this.sentences[this.sentenceIdx];
    if (!sentence || !this.audio) return;
    // Weight each word by its spoken length plus the pause that follows it,
    // so the highlight tracks the voice through commas and sentence ends
    // instead of drifting behind on a plain character count.
    const words: { start: number; weightStart: number }[] = [];
    const re = /\S+/g;
    let m: RegExpExecArray | null;
    let totalWeight = 0;
    while ((m = re.exec(sentence.text)) !== null) {
      const token = m[0];
      const letters = token.replace(/[^\p{L}\p{N}]/gu, '').length;
      let weight = Math.max(1.6, letters);
      if (/[،,;:؛:]$/.test(token)) weight += 2.2;
      if (/[.!?؟…۔]$/.test(token)) weight += 4.5;
      words.push({ start: m.index, weightStart: totalWeight });
      totalWeight += weight;
    }
    if (words.length === 0 || totalWeight <= 0) return;
    this.wordTimer = window.setInterval(() => {
      if (gen !== this.generation || !this.audio || this.state !== 'playing') return;
      const dur = this.audio.duration;
      if (!dur || !Number.isFinite(dur)) return;
      // Small lead so the highlight is never visibly behind the voice.
      const progress = Math.min(1, (this.audio.currentTime + 0.15) / dur);
      const weightPos = progress * totalWeight;
      let current = words[0];
      for (const w of words) {
        if (weightPos >= w.weightStart) current = w;
        else break;
      }
      this.handlers.onWord?.(this.pageIdx, sentence.offset + current.start);
    }, 100);
  }

  private prefetchNext(): void {
    const nextSentence = this.sentences[this.sentenceIdx + 1];
    if (nextSentence) {
      prefetchSpeech(nextSentence.text, detectTextLang(nextSentence.text, this.lang), this.speed());
      return;
    }
    if (this.mode === 'all') {
      const nextPage = this.pages[this.pageIdx + 1];
      if (nextPage?.audioUrl) return;
      if (nextPage) {
        const first = splitSentences(nextPage.text)[0];
        if (first) prefetchSpeech(first.text, detectTextLang(first.text, this.lang), this.speed());
      }
    }
  }

  private async speakCurrent(gen: number): Promise<void> {
    if (gen !== this.generation) return;
    if (this.sentenceIdx >= this.sentences.length) {
      if (this.mode === 'all' && this.pageIdx + 1 < this.pages.length) {
        this.pageIdx += 1;
        this.preparePage(this.pageIdx);
        this.handlers.onPageChange?.(this.pageIdx);
        window.setTimeout(() => void this.speakCurrent(gen), 350);
      } else {
        this.teardownAudio();
        this.setState('idle');
        this.handlers.onFinish?.();
      }
      return;
    }
    const pageFile = this.sentenceIdx === 0 ? this.pages[this.pageIdx]?.audioUrl : undefined;
    if (pageFile && (await this.playPageFile(gen, pageFile))) return;
    if (gen !== this.generation) return;
    const sentence = this.sentences[this.sentenceIdx];
    this.setState('loading');
    let blob: Blob;
    try {
      blob = await fetchSpeechAudio(sentence.text, detectTextLang(sentence.text, this.lang), this.speed());
    } catch (err) {
      if (gen !== this.generation) return;
      this.teardownAudio();
      this.setState('error');
      this.handlers.onError?.(voiceErrorMessage(this.lang, err));
      return;
    }
    if (gen !== this.generation) return;
    this.prefetchNext();
    this.teardownAudio();
    this.wholePageFile = false;
    this.objectUrl = URL.createObjectURL(blob);
    const audio = new Audio(this.objectUrl);
    audio.volume = this.volume;
    this.audio = audio;
    audio.onended = () => {
      if (gen !== this.generation) return;
      this.clearWordTimer();
      this.sentenceIdx += 1;
      void this.speakCurrent(gen);
    };
    audio.onerror = () => {
      if (gen !== this.generation) return;
      this.clearWordTimer();
      this.sentenceIdx += 1;
      void this.speakCurrent(gen);
    };
    try {
      await audio.play();
    } catch {
      if (gen !== this.generation) return;
      this.setState('error');
      this.handlers.onError?.(
        this.lang === 'ar'
          ? 'تعذر تشغيل الصوت على هذا الجهاز. اضغط زر القراءة مرة أخرى.'
          : 'Audio playback was blocked on this device. Press the read button again.',
      );
      return;
    }
    if (gen !== this.generation) return;
    this.setState('playing');
    this.startWordTimer(gen);
  }

  /** Play a pre-generated whole-page file. Returns false to fall back to TTS. */
  private async playPageFile(gen: number, url: string): Promise<boolean> {
    this.setState('loading');
    try {
      const res = await fetch(url);
      if (!res.ok) return false;
      const blob = await res.blob();
      if (gen !== this.generation) return true;
      if (!blob.type.startsWith('audio') && blob.size < 10000) return false;
      this.teardownAudio();
      this.wholePageFile = true;
      this.objectUrl = URL.createObjectURL(blob);
      const audio = new Audio(this.objectUrl);
      audio.volume = this.volume;
      // Pre-generated page files play a touch slower than TTS so the
      // owner's voice reading stays calm for children.
      audio.playbackRate = Math.min(1.15, Math.max(0.65, 0.9 * this.rate));
      this.audio = audio;
      audio.onended = () => {
        if (gen !== this.generation) return;
        this.clearWordTimer();
        this.wholePageFile = false;
        this.sentenceIdx = this.sentences.length;
        void this.speakCurrent(gen);
      };
      audio.onerror = () => {
        if (gen !== this.generation) return;
        this.clearWordTimer();
        this.wholePageFile = false;
        void this.speakCurrent(gen);
      };
      await audio.play();
      if (gen !== this.generation) return true;
      this.setState('playing');
      this.startWordTimer(gen);
      return true;
    } catch {
      return gen !== this.generation;
    }
  }
}
