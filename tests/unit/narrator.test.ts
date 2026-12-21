import { describe, expect, it } from 'vitest';
import { Narrator, splitSentences } from '../../src/utils/narrator';

describe('Narrator (ElevenLabs-backed)', () => {
  it('splits Arabic and English pages into sentences with offsets', () => {
    const ar = splitSentences('كان يا ما كان أسد قوي. ساعد الفأر الصغير الأسد؟ نعم!');
    expect(ar.length).toBe(3);
    expect(ar[0].offset).toBe(0);
    const en = splitSentences('Once upon a time. The mouse helped the lion!');
    expect(en.length).toBe(2);
  });

  it('control calls never throw before playback', () => {
    const narrator = new Narrator({});
    expect(() => {
      narrator.pause();
      narrator.resume();
      narrator.togglePause();
      narrator.replay();
      narrator.stop();
    }).not.toThrow();
  });
});
