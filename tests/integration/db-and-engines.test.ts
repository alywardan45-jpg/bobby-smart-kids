import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../src/database/db';
import { ensureSeeded, INITIAL_CHILD, INITIAL_QUIZZES } from '../../src/database/seed';
import { submitQuizAttempt } from '../../src/engines/rewards';
import { computeLearningSummary } from '../../src/engines/learning';
import { exportBackupJson, restoreBackupJson } from '../../src/storage/backup';
import { checkChildSafetyText } from '../../src/integrations/gemini-live/safety';

describe('IndexedDB, Engines & Backup Integration', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await ensureSeeded();
  });

  it('seeds initial child, stories (Lion & Mouse), books, and quizzes', async () => {
    const stories = await db.stories.toArray();
    const books = await db.books.toArray();
    const quizzes = await db.quizzes.toArray();

    expect(stories.some((s) => s.id === 'story-lion-mouse')).toBe(true);
    expect(books.length).toBeGreaterThanOrEqual(3);
    expect(quizzes.length).toBeGreaterThanOrEqual(2);
  });

  it('evaluates quiz server-locally, records attempt, awards points & unlocks achievement', async () => {
    const quiz = INITIAL_QUIZZES[0];
    const attempt = await submitQuizAttempt(INITIAL_CHILD.id, quiz, {
      'q-lm-1': '🐭 الفأر الصغير',
      'q-lm-2': 'صح',
    });

    expect(attempt.score).toBe(100);
    expect(attempt.pointsAwarded).toBe(quiz.rewardPoints);

    const updatedChild = await db.children.get(INITIAL_CHILD.id);
    expect(updatedChild?.points).toBe(INITIAL_CHILD.points + quiz.rewardPoints);

    const achievements = await db.achievements.where('childId').equals(INITIAL_CHILD.id).toArray();
    expect(achievements.some((a) => a.achievementKey === 'first_quiz')).toBe(true);

    const summary = await computeLearningSummary(updatedChild!);
    expect(summary.quizzesCompleted).toBe(1);
    expect(summary.averageQuizScore).toBe(100);

    // Idempotency: re-taking the same quiz must not award duplicate points
    const retryAttempt = await submitQuizAttempt(INITIAL_CHILD.id, quiz, {
      'q-lm-1': '🐭 الفأر الصغير',
      'q-lm-2': 'صح',
    });
    expect(retryAttempt.pointsAwarded).toBe(0);
    const afterRetry = await db.children.get(INITIAL_CHILD.id);
    expect(afterRetry?.points).toBe(INITIAL_CHILD.points + quiz.rewardPoints);
  });

  it('exports JSON backup and restores after clearing database', async () => {
    await db.stories.add({
      id: 'custom-test-story',
      titleAr: 'قصة تجريبية',
      titleEn: 'Test Story',
      descriptionAr: 'وصف',
      descriptionEn: 'Desc',
      coverEmoji: '📘',
      ageGroup: '7-9',
      readingLevel: 'beginner',
      language: 'both',
      category: 'تجربة',
      tags: [],
      chapters: [],
      rewardPoints: 10,
      createdAt: Date.now(),
    });

    const json = await exportBackupJson(false);
    await db.stories.clear();
    expect(await db.stories.count()).toBe(0);

    const res = await restoreBackupJson(json, 'merge');
    expect(res.importedRecords).toBeGreaterThan(0);
    const restored = await db.stories.get('custom-test-story');
    expect(restored?.titleAr).toBe('قصة تجريبية');
  });

  it('detects crisis and PII text safely', () => {
    expect(checkChildSafetyText('أريد أؤذي نفسي')).toEqual({ safe: false, layer: 'crisis' });
    expect(checkChildSafetyText('my phone is 01012345678')).toEqual({ safe: false, layer: 'pii' });
    expect(checkChildSafetyText('أحب قراءة القصص')).toEqual({ safe: true });
  });
});
