import { db } from '../database/db';
import type { Book, ChildProfile, Story } from '../types/models';

export interface LearningSummary {
  completedStories: number;
  quizzesCompleted: number;
  averageQuizScore: number;
  gamesPlayed: number;
  recommendedStories: Story[];
  recommendedBooks: Book[];
  skills: { labelAr: string; labelEn: string; percent: number }[];
}

export async function computeLearningSummary(child: ChildProfile): Promise<LearningSummary> {
  const [progress, attempts, games, stories, books] = await Promise.all([
    db.readingProgress.where('childId').equals(child.id).toArray(),
    db.quizAttempts.where('childId').equals(child.id).toArray(),
    db.gameResults.where('childId').equals(child.id).toArray(),
    db.stories.toArray(),
    db.books.toArray(),
  ]);

  const completedStoryIds = new Set(progress.filter((p) => p.completed && p.itemType === 'story').map((p) => p.itemId));
  const avgQuiz = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length)
    : 0;

  // Recommendations based on unread status + interests + reading level (not age alone)
  const unreadStories = stories.filter((s) => !s.archived && !completedStoryIds.has(s.id));
  const prioritizedStories = unreadStories.sort((a, b) => {
    const aMatch = a.tags.some((t) => child.interests.includes(t)) ? 1 : 0;
    const bMatch = b.tags.some((t) => child.interests.includes(t)) ? 1 : 0;
    return bMatch - aMatch;
  });

  const recommendedBooks = books.filter(
    (b) => b.readingLevel === child.readingLevel || b.ageGroup === child.ageGroup,
  );

  const readingPct = Math.min(100, completedStoryIds.size * 35);
  const quizPct = Math.min(100, avgQuiz || (attempts.length > 0 ? 50 : 10));
  const gamePct = Math.min(100, games.length * 20);

  return {
    completedStories: completedStoryIds.size,
    quizzesCompleted: attempts.length,
    averageQuizScore: avgQuiz,
    gamesPlayed: games.length,
    recommendedStories: (prioritizedStories.length ? prioritizedStories : stories).slice(0, 3),
    recommendedBooks: (recommendedBooks.length ? recommendedBooks : books).slice(0, 3),
    skills: [
      { labelAr: 'القراءة والفهم', labelEn: 'Reading & Comprehension', percent: readingPct },
      { labelAr: 'التفكير والاختبارات', labelEn: 'Critical Thinking & Quizzes', percent: quizPct },
      { labelAr: 'الألعاب والمهارات', labelEn: 'Games & Memory', percent: gamePct },
    ],
  };
}
