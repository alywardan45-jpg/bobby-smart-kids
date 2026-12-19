import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../src/database/db';
import { INITIAL_CHILD } from '../../src/database/seed';
import { exportBackupJson, restoreBackupJson } from '../../src/storage/backup';
import type { ReadingProgress } from '../../src/types/models';

/** Corrupted imports must fail clearly and leave local data untouched. */
describe('Backup export/import safety', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('exports child profiles together with progress', async () => {
    await db.children.put({ ...INITIAL_CHILD, name: 'سارة' });
    const record: ReadingProgress = {
      id: `${INITIAL_CHILD.id}_book_b1`,
      childId: INITIAL_CHILD.id,
      itemType: 'book',
      itemId: 'b1',
      currentChapterIndex: 0,
      currentPageIndex: 1,
      completed: true,
      favorite: true,
      lastReadAt: Date.now(),
    };
    await db.readingProgress.put(record);

    const json = await exportBackupJson(false);
    const parsed = JSON.parse(json) as { data: { children: { name: string }[]; readingProgress: unknown[] } };
    expect(parsed.data.children.some((child) => child.name === 'سارة')).toBe(true);
    expect(parsed.data.readingProgress).toHaveLength(1);
    expect(json).not.toMatch(/AIza[0-9A-Za-z-_]{20,}/);
  });

  it('rejects corrupted JSON with a clear error and keeps current data', async () => {
    await db.children.put({ ...INITIAL_CHILD, name: 'نور' });
    await db.readingProgress.put({
      id: `${INITIAL_CHILD.id}_book_b1`,
      childId: INITIAL_CHILD.id,
      itemType: 'book',
      itemId: 'b1',
      currentChapterIndex: 0,
      currentPageIndex: 2,
      completed: true,
      favorite: false,
      lastReadAt: Date.now(),
    });

    await expect(restoreBackupJson('{ broken json', 'merge')).rejects.toThrow(/تالف/);
    await expect(restoreBackupJson('{"version":1,"data":{"children":"oops"}}')).rejects.toThrow(/غير صالح/);

    expect((await db.children.get(INITIAL_CHILD.id))?.name).toBe('نور');
    expect((await db.readingProgress.get(`${INITIAL_CHILD.id}_book_b1`))?.currentPageIndex).toBe(2);
  });
});
