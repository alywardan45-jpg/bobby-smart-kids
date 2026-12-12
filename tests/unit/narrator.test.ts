import { describe, expect, it } from 'vitest';
import { Narrator } from '../../src/utils/narrator';

describe('Narrator (jsdom without speechSynthesis)', () => {
  it('reports unsupported state and never throws on control calls', () => {
    expect(Narrator.isSupported()).toBe(false);
    const states: string[] = [];
    const narrator = new Narrator({ onState: (s) => states.push(s) });

    expect(() => narrator.play([{ text: 'في قديم الزمان، كان يعيش أسد قوي.' }])).not.toThrow();
    expect(states).toContain('unsupported');

    expect(() => {
      narrator.pause();
      narrator.resume();
      narrator.togglePause();
      narrator.stop();
    }).not.toThrow();

    expect(narrator.getState()).toBe('unsupported');
  });
});
