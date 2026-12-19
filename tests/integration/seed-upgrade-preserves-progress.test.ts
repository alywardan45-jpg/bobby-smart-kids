import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../src/database/db';
import { ensureSeeded, INITIAL_CHILD } from '../../src/database/seed';
import type { ReadingProgress } from '../../src/types/models';

/**
 * The book catalogue now loads through dynamic imports. This regression test
 * proves the async seed upgrade path is still additive: a second ensureSeeded()
 * run (existing install) must keep reading progress and favorites untouched.
 */
describe('Async seed upgrade preserves child data', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('keeps readingProgress and favorite flags after re-seeding', async () => {
    await ensureSeeded();
    const books = await db.books.toArray();
    expect(books.length).toBeGreaterThan(0);
    const book = books[0];

    const record: ReadingProgress = {
      id: `${INITIAL_CHILD.id}_book_${book.id}`,
      childId: INITIAL_CHILD.id,
      itemType: 'book',
      itemId: book.id,
      currentChapterIndex: 0,
      currentPageIndex: 2,
      completed: false,
      favorite: true,
      lastReadAt: Date.now(),
    };
    await db.readingProgress.put(record);

    const bookCountBefore = await db.books.count();
    const pointsBefore = (await db.children.get(INITIAL_CHILD.id))?.points;

    // Simulates the next app launch: books already exist, so the upgrade path runs.
    await ensureSeeded();

    const saved = await db.readingProgress.get(record.id);
    expect(saved?.currentPageIndex).toBe(2);
    expect(saved?.favorite).toBe(true);
    expect(saved?.completed).toBe(false);
    expect(await db.books.count()).toBe(bookCountBefore);
    expect((await db.children.get(INITIAL_CHILD.id))?.points).toBe(pointsBefore);
  });
});
