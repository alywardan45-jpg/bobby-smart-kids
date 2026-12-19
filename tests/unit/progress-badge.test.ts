import { describe, expect, it } from 'vitest';
import { progressKey, storyBadge } from '../../src/features/library/progressKey';
import type { ReadingProgress } from '../../src/types/models';

const progress = (over: Partial<ReadingProgress>): ReadingProgress => ({
  id: 'x',
  childId: 'child',
  itemType: 'story',
  itemId: 'shared-id',
  currentChapterIndex: 0,
  currentPageIndex: 0,
  completed: false,
  favorite: false,
  lastReadAt: 0,
  ...over,
});

describe('progressKey', () => {
  it('never mixes a book and a story that share the same id', () => {
    expect(progressKey('book', 'shared-id')).not.toBe(progressKey('story', 'shared-id'));
    expect(progressKey('story', 'shared-id')).toBe('story:shared-id');
  });
});

describe('storyBadge', () => {
  it('is new without progress', () => {
    expect(storyBadge(undefined, 9)).toEqual({ state: 'new', pageNumber: 1, percent: 0 });
  });

  it('shows the resume page while reading', () => {
    const badge = storyBadge(progress({ currentPageIndex: 2 }), 9);
    expect(badge.state).toBe('reading');
    expect(badge.pageNumber).toBe(3);
    expect(badge.percent).toBe(33);
  });

  it('is completed at 100% even if the saved page is behind', () => {
    expect(storyBadge(progress({ completed: true, currentPageIndex: 4 }), 9)).toEqual({
      state: 'completed',
      pageNumber: 9,
      percent: 100,
    });
  });

  it('clamps a saved page beyond the current story length', () => {
    const badge = storyBadge(progress({ currentPageIndex: 50 }), 9);
    expect(badge.pageNumber).toBe(9);
    expect(badge.percent).toBeLessThanOrEqual(95);
  });
});
