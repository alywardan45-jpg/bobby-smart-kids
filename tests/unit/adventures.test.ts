import { describe, expect, it } from 'vitest';
import { ageBandFor, bobbyLine } from '../../src/features/bobby-character/bobbyLines';
import { ADVENTURES, stageQuestions } from '../../src/features/adventures/adventuresData';
import {
  adventureDone,
  earnedCertificates,
  isRecommended,
  isStageUnlocked,
  starsForScore,
  totalStars,
  type AdventureProgress,
} from '../../src/features/adventures/adventuresLogic';

const done = (score = 100) => ({ score, stars: starsForScore(score), pointsAwarded: 10, completedAt: 1 });

describe('adventure progression (مغامرات بوبي)', () => {
  it('locks stages until previous ones are completed', () => {
    const ids = ['a', 'b', 'c'];
    expect(isStageUnlocked(ids, 0, {})).toBe(true);
    expect(isStageUnlocked(ids, 1, {})).toBe(false);
    expect(isStageUnlocked(ids, 2, { a: done() })).toBe(false);
    expect(isStageUnlocked(ids, 2, { a: done(), b: done() })).toBe(true);
  });

  it('awards stars by real score', () => {
    expect(starsForScore(100)).toBe(3);
    expect(starsForScore(90)).toBe(3);
    expect(starsForScore(75)).toBe(2);
    expect(starsForScore(40)).toBe(1);
  });

  it('certificates only for fully completed adventures', () => {
    const seasons = ADVENTURES.find((a) => a.id === 'seasons')!;
    const partial: AdventureProgress = { [seasons.stages[0].id]: done() };
    expect(earnedCertificates(ADVENTURES, partial)).toHaveLength(0);
    const full: AdventureProgress = Object.fromEntries(seasons.stages.map((s) => [s.id, done()]));
    expect(adventureDone(seasons.stages.map((s) => s.id), full)).toBe(true);
    expect(earnedCertificates(ADVENTURES, full).map((a) => a.id)).toEqual(['seasons']);
    expect(totalStars(full)).toBe(seasons.stages.length * 3);
  });

  it('has the 6 spec adventures, each stage answerable with valid keys', () => {
    expect(ADVENTURES.map((a) => a.id)).toEqual(['letters', 'numbers', 'seasons', 'animals', 'math', 'english']);
    for (const adv of ADVENTURES) {
      expect(adv.stages.length).toBeGreaterThanOrEqual(3);
      expect(adv.cover).toContain('assets/illustrations/adventures/');
      for (const stage of adv.stages) {
        const qs = stageQuestions(stage);
        expect(qs.length, stage.id).toBeGreaterThan(0);
        for (const q of qs) {
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThan(q.optionsAr.length);
        }
      }
    }
  });

  it('seasons unit: 4 season stages with images + final quiz of at least 5', () => {
    const seasons = ADVENTURES.find((a) => a.id === 'seasons')!;
    expect(seasons.stages).toHaveLength(5);
    for (const st of seasons.stages.slice(0, 4)) expect(st.image).toContain('season-');
    expect(stageQuestions(seasons.stages[4]).length).toBeGreaterThanOrEqual(5);
  });

  it('age bands map and recommendations follow the child', () => {
    expect(ageBandFor('4-6')).toBe('5-6');
    expect(ageBandFor('7-9')).toBe('8-10');
    expect(ageBandFor('10-12')).toBe('10-12');
    expect(ageBandFor(undefined, 4)).toBe('4-5');
    expect(ageBandFor(undefined, 7)).toBe('6-8');
    const letters = ADVENTURES.find((a) => a.id === 'letters')!;
    expect(isRecommended(letters.ageBands, '4-6')).toBe(true);
    expect(isRecommended(letters.ageBands, '10-12')).toBe(false);
  });

  it('Bobby lines adapt by age and rotate praise', () => {
    expect(bobbyLine('greeting', '4-5', 'ar')).not.toBe(bobbyLine('greeting', '10-12', 'ar'));
    const praises = new Set([0, 1, 2, 3].map((s) => bobbyLine('celebrate', '8-10', 'ar', s)));
    expect(praises.size).toBeGreaterThan(1);
    expect(bobbyLine('wrong', '5-6', 'ar')).toContain('حاول');
  });
});
