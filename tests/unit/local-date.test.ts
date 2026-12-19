import { describe, expect, it } from 'vitest';
import { addDays, computeStreak, dailyGoalProgress, localDayKey } from '../../src/utils/localDate';

/**
 * All fixtures use local Date constructors, so the expectations hold in any
 * timezone: the code must follow local midnight, not UTC.
 */
describe('localDayKey', () => {
  it('uses the local calendar day across midnight', () => {
    expect(localDayKey(new Date(2026, 11, 16, 23, 59))).toBe('2026-12-16');
    expect(localDayKey(new Date(2026, 11, 17, 0, 1))).toBe('2026-12-17');
  });

  it('addDays crosses months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('computeStreak', () => {
  const now = new Date(2026, 11, 16, 10, 0).getTime();

  it('counts consecutive days ending today', () => {
    expect(computeStreak(['2026-12-16', '2026-12-15', '2026-12-14'], now)).toBe(3);
  });

  it('keeps the streak while today is still open', () => {
    expect(computeStreak(['2026-12-15', '2026-12-14'], now)).toBe(2);
    // One empty day is grace: the day before yesterday still counts today.
    expect(computeStreak(['2026-12-14'], now)).toBe(1);
  });

  it('breaks after two fully empty days', () => {
    expect(computeStreak(['2026-12-13'], now)).toBe(0);
  });

  it('stops at the first gap', () => {
    expect(computeStreak(['2026-12-16', '2026-12-15', '2026-12-13'], now)).toBe(2);
  });

  it('is zero with no activity', () => {
    expect(computeStreak([], now)).toBe(0);
  });
});

describe('dailyGoalProgress', () => {
  it('floors minutes and caps at 100%', () => {
    expect(dailyGoalProgress(15, 59)).toMatchObject({ minutes: 0, percent: 0, met: false });
    expect(dailyGoalProgress(15, 600)).toMatchObject({ minutes: 10, percent: 67, met: false });
    expect(dailyGoalProgress(15, 900)).toMatchObject({ minutes: 15, percent: 100, met: true });
    expect(dailyGoalProgress(15, 9999)).toMatchObject({ percent: 100, met: true });
  });

  it('changing the goal mid-day changes only the comparison', () => {
    expect(dailyGoalProgress(10, 600).met).toBe(true);
    expect(dailyGoalProgress(20, 600).met).toBe(false);
  });
});
