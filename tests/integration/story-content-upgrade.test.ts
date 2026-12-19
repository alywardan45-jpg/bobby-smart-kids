import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../src/database/db';
import { ensureSeeded, INITIAL_CHILD, INITIAL_STORIES } from '../../src/database/seed';
import type { ReadingProgress, Story } from '../../src/types/models';

/**
 * Enriched story text is delivered through a contentVersion bump. The upgrade
 * must refresh the story in place while keeping reading progress, favorites and
 * the parent's archive state exactly as they were.
 */
describe('Story content upgrade', () => {
  beforeEach(async () => {
    vi.unstubAllGlobals();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
    await db.delete();
    await db.open();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const progressFor = (storyId: string): ReadingProgress => ({
    id: `${INITIAL_CHILD.id}_story_${storyId}`,
    childId: INITIAL_CHILD.id,
    itemType: 'story',
    itemId: storyId,
    currentChapterIndex: 0,
    currentPageIndex: 0,
    completed: false,
    favorite: true,
    lastReadAt: Date.now(),
  });

  it('refreshes INITIAL_STORIES text but keeps progress, favorites and archived stories', async () => {
    await ensureSeeded();

    // Every seeded story follows the 8-page + lesson-on-page-9 pattern.
    for (const story of INITIAL_STORIES) {
      const stored = await db.stories.get(story.id);
      const flat = stored?.chapters.flatMap((ch) => ch.pages) ?? [];
      expect(flat.length, story.id).toBe(9);
      expect(flat[8].textAr, story.id).toContain('الدرس المستفاد');
    }

    // Simulate an older install: short text, old content version.
    const oldChapter: Story['chapters'][number] = {
      id: 'ch-1',
      titleAr: 'الجزء الأول: الأسد النائم',
      titleEn: 'Part 1: The Sleeping Lion',
      pages: [
        {
          id: 'p-1',
          pageNumber: 1,
          textAr: 'نسخة قديمة قصيرة.',
          textEn: 'An old short version.',
        },
      ],
    };
    await db.stories.update('story-lion-mouse', { contentVersion: 1, chapters: [oldChapter] });
    await db.readingProgress.put(progressFor('story-lion-mouse'));

    // Archived stories must keep both their archive flag and their old content.
    await db.stories.update('story-ant-dove', { contentVersion: 1, archived: true });

    await ensureSeeded();

    const refreshed = await db.stories.get('story-lion-mouse');
    const currentVersion = INITIAL_STORIES.find((s) => s.id === 'story-lion-mouse')?.contentVersion;
    expect(refreshed?.contentVersion).toBe(currentVersion);
    expect(refreshed?.chapters.length).toBeGreaterThan(1);
    expect(refreshed?.chapters[0].pages[0].id).toBe('p-1');

    const saved = await db.readingProgress.get(`${INITIAL_CHILD.id}_story_story-lion-mouse`);
    expect(saved?.currentChapterIndex).toBe(0);
    expect(saved?.currentPageIndex).toBe(0);
    expect(saved?.favorite).toBe(true);

    const archived = await db.stories.get('story-ant-dove');
    expect(archived?.archived).toBe(true);
    expect(archived?.contentVersion).toBe(1);
  });

  it('refreshes stories from content/stories.json only when newer and not archived', async () => {
    const remoteStory: Story = {
      id: 'story-tortoise-hare',
      titleAr: 'السلحفاة والأرنب',
      titleEn: 'The Tortoise and the Hare',
      descriptionAr: 'قصة عن الصبر.',
      descriptionEn: 'A tale about patience.',
      coverEmoji: '🐢',
      ageGroup: '4-6',
      readingLevel: 'beginner',
      language: 'both',
      category: 'قصص الحيوانات',
      tags: ['الحيوانات'],
      rewardPoints: 30,
      contentVersion: 2,
      createdAt: 1,
      chapters: [
        {
          id: 'c1',
          titleAr: 'البداية',
          titleEn: 'Start',
          pages: [{ id: 'remote-p1', pageNumber: 1, textAr: 'نص جديد غني.', textEn: 'New rich text.' }],
        },
      ],
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => [remoteStory] })),
    );
    await db.stories.put({ ...remoteStory, contentVersion: 1, chapters: [] });
    await db.readingProgress.put(progressFor('story-tortoise-hare'));

    await ensureSeeded();

    const refreshed = await db.stories.get('story-tortoise-hare');
    expect(refreshed?.contentVersion).toBe(2);
    expect(refreshed?.chapters[0].pages[0].id).toBe('remote-p1');
    const saved = await db.readingProgress.get(`${INITIAL_CHILD.id}_story_story-tortoise-hare`);
    expect(saved?.favorite).toBe(true);
    expect(saved?.currentChapterIndex).toBe(0);
  });
});
