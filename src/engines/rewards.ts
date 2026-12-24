import { db } from '../database/db';
import type { ChildAchievement, Quiz, QuizAttempt } from '../types/models';

export async function awardPointsAndCheckAchievements(
  childId: string,
  pointsDelta: number,
  reasonKey?: string,
): Promise<{ newPoints: number; newLevel: number; unlocked?: ChildAchievement }> {
  return db.transaction('rw', db.children, db.achievements, async () => {
    const child = await db.children.get(childId);
    if (!child) throw new Error('Child profile not found');

    const newPoints = Math.max(0, child.points + pointsDelta);
    const newLevel = Math.floor(newPoints / 100) + 1;
    const today = new Date().toISOString().slice(0, 10);
    const streakDays = child.lastActiveDate === today ? child.streakDays : child.streakDays + 1;

    await db.children.update(childId, {
      points: newPoints,
      level: newLevel,
      streakDays,
      lastActiveDate: today,
    });

    let unlocked: ChildAchievement | undefined;
    if (reasonKey) {
      const achId = `${childId}_${reasonKey}`;
      const existing = await db.achievements.get(achId);
      if (!existing) {
        const meta: Record<string, { titleAr: string; titleEn: string; icon: string }> = {
          first_story: { titleAr: 'قارئ القصص الأول', titleEn: 'First Story Reader', icon: '📖' },
          first_quiz: { titleAr: 'بطل الاختبارات', titleEn: 'Quiz Champion', icon: '🏆' },
          first_game: { titleAr: 'لاعب ذكي', titleEn: 'Smart Gamer', icon: '🎮' },
          level_2: { titleAr: 'المستوى الثاني', titleEn: 'Level 2 Explorer', icon: '⭐' },
        };
        const adventureMeta: Record<string, { titleAr: string; titleEn: string; icon: string }> = {
          adventure_letters: { titleAr: 'ميدالية بطل الحروف', titleEn: 'Letter Hero Medal', icon: '🔤' },
          adventure_numbers: { titleAr: 'ميدالية ملك الأرقام', titleEn: 'Number King Medal', icon: '👑' },
          adventure_seasons: { titleAr: 'ميدالية مستكشف الفصول', titleEn: 'Seasons Explorer Medal', icon: '🍂' },
          adventure_animals: { titleAr: 'ميدالية صديق الحيوانات', titleEn: 'Animal Friend Medal', icon: '🦁' },
          adventure_math: { titleAr: 'ميدالية بطل الرياضيات', titleEn: 'Maths Champion Medal', icon: '🧮' },
          adventure_english: { titleAr: 'ميدالية نجم الإنجليزية', titleEn: 'English Star Medal', icon: '🇬🇧' },
        };
        const info = meta[reasonKey] ?? adventureMeta[reasonKey];
        if (info) {
          unlocked = {
            id: achId,
            childId,
            achievementKey: reasonKey,
            ...info,
            unlockedAt: Date.now(),
          };
          await db.achievements.add(unlocked);
        }
      }
    }

    return { newPoints, newLevel, unlocked };
  });
}

export async function submitQuizAttempt(
  childId: string,
  quizInput: Quiz,
  answers: Record<string, string>,
): Promise<QuizAttempt> {
  // Always read authoritative quiz & answer key from IndexedDB, never trust client-submitted score
  const quiz = (await db.quizzes.get(quizInput.id)) ?? quizInput;

  let correctCount = 0;
  for (const q of quiz.questions) {
    if ((answers[q.id] ?? '').trim() === q.correctAnswer.trim()) {
      correctCount += 1;
    }
  }
  const totalQuestions = quiz.questions.length;
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  // Idempotency: prevent repeating the same quiz from farming points endlessly
  const priorPassed = await db.quizAttempts
    .where('childId')
    .equals(childId)
    .filter((a) => a.quizId === quiz.id && a.pointsAwarded > 0)
    .count();

  const pointsAwarded = priorPassed > 0 ? 0 : Math.round((score / 100) * quiz.rewardPoints);

  const attempt: QuizAttempt = {
    id: `attempt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    childId,
    quizId: quiz.id,
    score,
    totalQuestions,
    correctCount,
    answers,
    pointsAwarded,
    completedAt: Date.now(),
  };

  await db.quizAttempts.add(attempt);
  if (pointsAwarded > 0) {
    await awardPointsAndCheckAchievements(childId, pointsAwarded, 'first_quiz');
  }
  return attempt;
}
