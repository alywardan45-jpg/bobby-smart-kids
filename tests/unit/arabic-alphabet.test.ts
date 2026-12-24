import { describe, expect, it } from 'vitest';
import {
  ALPHABET_GROUPS,
  ARABIC_ALPHABET,
  arabicAnswerMatches,
  letterSayAr,
  normalizeArabic,
} from '../../src/features/adventures/arabicAlphabet';
import { ADVENTURES, stageQuestions } from '../../src/features/adventures/adventuresData';
import { ALL_LESSONS } from '../../src/features/lessons/lessonsData';

const EXPECTED = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي';

describe('Arabic alphabet (الحروف الأبجدية كلها)', () => {
  it('has all 28 letters in order, each with name, sound, word and emoji', () => {
    expect(ARABIC_ALPHABET).toHaveLength(28);
    expect(ARABIC_ALPHABET.map((l) => l.letter.replace('ـ', '')).join('')).toBe(EXPECTED);
    for (const l of ARABIC_ALPHABET) {
      expect(l.nameAr.length).toBeGreaterThan(0);
      expect(l.soundAr).toContain('َ'); // fatha sound
      expect(normalizeArabic(l.wordPlainAr).startsWith(normalizeArabic(l.letter))).toBe(true);
      expect(l.emoji.length).toBeGreaterThan(0);
      expect(letterSayAr(l)).toContain(l.nameAr);
      expect(letterSayAr(l)).toContain(l.wordAr);
    }
    // No duplicate letters or example words.
    expect(new Set(ARABIC_ALPHABET.map((l) => l.letter)).size).toBe(28);
    expect(new Set(ARABIC_ALPHABET.map((l) => l.wordPlainAr)).size).toBe(28);
  });

  it('splits into 4 groups of 7 covering the whole alphabet', () => {
    expect(ALPHABET_GROUPS.map((g) => g.length)).toEqual([7, 7, 7, 7]);
    expect(ALPHABET_GROUPS.flat()).toEqual(ARABIC_ALPHABET);
  });

  it('letters adventure covers every letter in cards, with Arabic mic practice', () => {
    const letters = ADVENTURES.find((a) => a.id === 'letters')!;
    const cardLabels = letters.stages.flatMap((s) => (s.cards ?? []).map((c) => c.labelAr));
    for (const l of ARABIC_ALPHABET) {
      expect(cardLabels.some((label) => label.startsWith(`${l.letter} —`)), l.letter).toBe(true);
    }
    // Full board stage has all 28 cards.
    const board = letters.stages.find((s) => s.id === 'letters-8')!;
    expect(board.cards).toHaveLength(28);
    // Every letter group stage has Arabic pronunciation practice + questions.
    for (const id of ['letters-1', 'letters-5', 'letters-6', 'letters-7', 'letters-8']) {
      const stage = letters.stages.find((s) => s.id === id)!;
      expect(stage.cards?.length, id).toBeGreaterThanOrEqual(7);
      expect(stage.pronounce?.length, id).toBeGreaterThanOrEqual(3);
      for (const p of stage.pronounce ?? []) {
        expect(p.lang).toBe('ar');
        expect(p.say).toContain('حرف');
      }
      expect(stageQuestions(stage).length, id).toBeGreaterThanOrEqual(3);
    }
  });

  it('preparatory Arabic lesson shows the alphabet chart', () => {
    const lesson = ALL_LESSONS.find((l) => l.id === 'ar-pre-1')!;
    expect(lesson.alphabetChart).toBe(true);
    expect(lesson.sections.some((s) => s.headingAr.includes('لوحة الحروف'))).toBe(true);
  });

  it('Arabic answer matching ignores harakat and alef/ta-marbuta forms', () => {
    expect(arabicAnswerMatches('بَطّة', 'بطة')).toBe(true);
    expect(arabicAnswerMatches('اسد', 'أسد')).toBe(true);
    expect(arabicAnswerMatches('حرف الباء بطة', 'بطة')).toBe(true);
    expect(arabicAnswerMatches('هديه', 'هدية')).toBe(true);
    expect(arabicAnswerMatches('تفاح', 'بطة')).toBe(false);
    expect(arabicAnswerMatches('', 'بطة')).toBe(false);
  });
});
