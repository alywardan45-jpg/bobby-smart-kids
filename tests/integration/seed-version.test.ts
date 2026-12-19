import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../src/database/db';
import { ensureSeeded, INITIAL_CHILD, SEED_VERSION } from '../../src/database/seed';
import type { ReadingProgress } from '../../src/types/models';

/**
 * The book catalogue is loaded through dynamic chunks and guarded by
 * db.meta.seedVersion. These tests cover the three states: fresh install,
 * no-op (version matches) and upgrade (older version), proving that child
 * data is never touched.
 */
describe('Book catalogue seed version', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('fresh install: seeds the catalogue and stores the current version', async () => {
    await ensureSeeded();
    expect(await db.books.count()).toBeGreaterThan(0);
    expect((await db.meta.get('seedVersion'))?.value).toBe(String(SEED_VERSION));
  });

  it('no-op: skips loading the catalogue when the stored version matches', async () => {
    await ensureSeeded();
    // Emptied on purpose: if the chunks were loaded again, the table would refill.
    await db.books.clear();
    await ensureSeeded();
    expect(await db.books.count()).toBe(0);
    expect((await db.meta.get('seedVersion'))?.value).toBe(String(SEED_VERSION));
  });

  it('upgrade: reloads the catalogue and keeps progress, favorites and points', async () => {
    await ensureSeeded();
    const bookCount = await db.books.count();
    const book = (await db.books.toArray())[0];

    const record: ReadingProgress = {
      id: `${INITIAL_CHILD.id}_book_${book.id}`,
      childId: INITIAL_CHILD.id,
      itemType: 'book',
      itemId: book.id,
      currentChapterIndex: 0,
      currentPageIndex: 3,
      completed: false,
      favorite: true,
      lastReadAt: Date.now(),
    };
    await db.readingProgress.put(record);
    const child = await db.children.get(INITIAL_CHILD.id);
    const points = (child?.points ?? 0) + 42;
    await db.children.update(INITIAL_CHILD.id, { points });

    // Simulate an older install: stored version differs from the code's.
    await db.meta.put({ key: 'seedVersion', value: '0' });
    await ensureSeeded();

    expect(await db.books.count()).toBe(bookCount);
    expect((await db.meta.get('seedVersion'))?.value).toBe(String(SEED_VERSION));
    const saved = await db.readingProgress.get(record.id);
    expect(saved?.currentPageIndex).toBe(3);
    expect(saved?.favorite).toBe(true);
    expect((await db.children.get(INITIAL_CHILD.id))?.points).toBe(points);
  });
});
