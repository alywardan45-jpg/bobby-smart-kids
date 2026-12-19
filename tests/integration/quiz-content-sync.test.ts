import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../src/database/db';
import { ensureSeeded, syncRemoteQuizzes } from '../../src/database/seed';
import type { Quiz, QuizAttempt } from '../../src/types/models';

const remoteQuiz = (contentVersion: number, promptAr: string): Quiz => ({
  id: 'quiz-sync-test',
  titleAr: 'اختبار المزامنة',
  titleEn: 'Sync quiz',
  storyId: 'story-lion-mouse',
  ageGroup: '4-6',
  difficulty: 'easy',
  rewardPoints: 10,
  contentVersion,
  createdAt: 1,
  questions: [
    {
      id: 'q-sync-1',
      type: 'mcq',
      promptAr,
      promptEn: 'Sync question',
      optionsAr: ['أ', 'ب'],
      optionsEn: ['A', 'B'],
      correctAnswer: 'أ',
      explanationAr: 'شرح',
      explanationEn: 'Explanation',
      skill: 'values',
    },
  ],
});

const attempt: QuizAttempt = {
  id: 'attempt-sync-1',
  childId: 'child-a',
  quizId: 'quiz-sync-test',
  score: 100,
  totalQuestions: 1,
  correctCount: 1,
  answers: { 'q-sync-1': 'أ' },
  pointsAwarded: 10,
  completedAt: 1,
};

describe('Quiz content sync', () => {
  beforeEach(async () => {
    vi.unstubAllGlobals();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
    await db.delete();
    await db.open();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('upserts by quiz id: running twice does not duplicate and attempts survive edits', async () => {
    await ensureSeeded();
    await db.quizAttempts.add(attempt);

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => [remoteQuiz(2, 'سؤال أول')] })),
    );
    await syncRemoteQuizzes();
    await syncRemoteQuizzes();

    expect(await db.quizzes.where('id').equals('quiz-sync-test').count()).toBe(1);
    expect((await db.quizzes.get('quiz-sync-test'))?.questions[0].promptAr).toBe('سؤال أول');
    expect(await db.quizAttempts.get(attempt.id)).toBeTruthy();

    // A newer version updates the text; the child's attempt is untouched.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => [remoteQuiz(3, 'سؤال محدّث')] })),
    );
    await syncRemoteQuizzes();
    expect((await db.quizzes.get('quiz-sync-test'))?.questions[0].promptAr).toBe('سؤال محدّث');
    expect(await db.quizAttempts.get(attempt.id)).toBeTruthy();
  });

  it('never downgrades a stored quiz to an older remote version', async () => {
    await ensureSeeded();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => [remoteQuiz(4, 'أحدث نص')] })),
    );
    await syncRemoteQuizzes();

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => [remoteQuiz(1, 'نص قديم')] })),
    );
    await syncRemoteQuizzes();

    expect((await db.quizzes.get('quiz-sync-test'))?.questions[0].promptAr).toBe('أحدث نص');
  });
});
