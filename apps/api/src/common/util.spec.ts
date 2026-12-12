import { calculateAge, levelForXp, paged, pagination } from './util';

describe('calculateAge', () => {
  it('computes completed years', () => {
    expect(calculateAge(new Date('2018-05-10'), new Date('2026-12-08'))).toBe(8);
    expect(calculateAge(new Date('2018-12-20'), new Date('2026-12-08'))).toBe(7);
  });
});

describe('levelForXp', () => {
  it('levels every 100 XP starting at 1', () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(99)).toBe(1);
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(250)).toBe(3);
  });
});

describe('pagination', () => {
  it('clamps and computes skip', () => {
    expect(pagination({ page: 2, limit: 10 })).toEqual({ page: 2, limit: 10, skip: 10 });
    expect(paged([1, 2], 25, 1, 10).totalPages).toBe(3);
  });
});
