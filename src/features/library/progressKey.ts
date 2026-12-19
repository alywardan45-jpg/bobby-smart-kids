import type { ReadingProgress } from '../../types/models';

/**
 * Books and stories live in the same readingProgress table, so a raw itemId
 * can collide (a parent-added story may reuse a book id). Always key by type.
 */
export const progressKey = (itemType: ReadingProgress['itemType'], itemId: string): string =>
  `${itemType}:${itemId}`;

export interface StoryBadge {
  state: 'new' | 'reading' | 'completed';
  /** 1-based page the child would resume from. */
  pageNumber: number;
  percent: number;
}

/** Badge state for a story card, from its saved progress and its page count. */
export function storyBadge(progress: ReadingProgress | undefined, totalPages: number): StoryBadge {
  const total = Math.max(1, totalPages);
  if (progress?.completed) return { state: 'completed', pageNumber: total, percent: 100 };
  const pageIndex = progress?.currentPageIndex ?? 0;
  if (!progress || pageIndex <= 0) return { state: 'new', pageNumber: 1, percent: 0 };
  const pageNumber = Math.min(pageIndex + 1, total);
  return {
    state: 'reading',
    pageNumber,
    percent: Math.min(95, Math.round((pageNumber / total) * 100)),
  };
}
