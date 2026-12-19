import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { deleteChildCompletely } from '../../src/database/children';
import { db } from '../../src/database/db';
import type { ChildProfile, ReadingProgress } from '../../src/types/models';

const makeChild = (id: string, name: string): ChildProfile => ({
  id,
  name,
  avatar: 'owl',
  ageGroup: '7-9',
  readingLevel: 'intermediate',
  preferredLang: 'ar',
  interests: [],
  points: 10,
  level: 1,
  streakDays: 2,
  lastActiveDate: '2026-01-01',
  dailyGoalMinutes: 20,
  createdAt: Date.now(),
});

const makeProgress = (childId: string, bookId: string): ReadingProgress => ({
  id: `${childId}_book_${bookId}`,
  childId,
  itemType: 'book',
  itemId: bookId,
  currentChapterIndex: 0,
  currentPageIndex: 1,
  completed: true,
  favorite: true,
  lastReadAt: Date.now(),
});

describe('Child profile deletion', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('removes only the deleted child data and keeps siblings intact', async () => {
    await db.children.bulkAdd([makeChild('child-a', 'Ali'), makeChild('child-b', 'Mona')]);
    await db.readingProgress.bulkAdd([
      makeProgress('child-a', 'book-1'),
      makeProgress('child-b', 'book-2'),
    ]);
    await db.achievements.bulkAdd([
      { id: 'child-a_first', childId: 'child-a', achievementKey: 'first', titleAr: 'أول', titleEn: 'First', icon: '🌱', unlockedAt: 1 },
      { id: 'child-b_first', childId: 'child-b', achievementKey: 'first', titleAr: 'أول', titleEn: 'First', icon: '🌱', unlockedAt: 2 },
    ]);

    await deleteChildCompletely('child-a');

    expect(await db.children.get('child-a')).toBeUndefined();
    expect(await db.readingProgress.where('childId').equals('child-a').count()).toBe(0);
    expect(await db.achievements.where('childId').equals('child-a').count()).toBe(0);

    expect((await db.children.get('child-b'))?.name).toBe('Mona');
    expect((await db.readingProgress.where('childId').equals('child-b').toArray())[0]?.itemId).toBe('book-2');
    expect(await db.achievements.where('childId').equals('child-b').count()).toBe(1);
  });

  it('refuses to delete the last remaining child', async () => {
    await db.children.add(makeChild('only-child', 'Solo'));
    await expect(deleteChildCompletely('only-child')).rejects.toThrow();
    expect(await db.children.count()).toBe(1);
  });
});
