import { describe, expect, it } from 'vitest';
import { buildWeeklyReport } from '../../src/features/parent/weeklyReport';
import type { Book, LearningSession, QuizAttempt, ReadingProgress, Story } from '../../src/types/models';

/**
 * Fixtures are built with local Date constructors, so the assertions hold in
 * any timezone: the report must follow local midnight, not UTC.
 */
const NOW = new Date(2026, 11, 16, 10, 0).getTime(); // Wednesday 16 Dec 2026, local
const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();

const session = (id: string, updatedAt: number, elapsedSeconds: number): LearningSession => ({
  id,
  childId: 'child-a',
  date: '2026-12-16',
  elapsedSeconds,
  updatedAt,
});

const book: Book = {
  id: 'book-a',
  titleAr: 'كتاب أ',
  titleEn: 'Book A',
  author: 'test',
  descriptionAr: '',
  descriptionEn: '',
  coverEmoji: '📘',
  ageGroup: '7-9',
  readingLevel: 'intermediate',
  language: 'both',
  category: 'test',
  pagesCount: 10,
  contentAr: [],
  contentEn: [],
  createdAt: 1,
};

const story: Story = {
  id: 'story-a',
  titleAr: 'قصة أ',
  titleEn: 'Story A',
  descriptionAr: '',
  descriptionEn: '',
  coverEmoji: '📖',
  ageGroup: '7-9',
  readingLevel: 'intermediate',
  language: 'both',
  category: 'test',
  tags: [],
  rewardPoints: 10,
  createdAt: 1,
  chapters: [
    {
      id: 'c1',
      titleAr: 'ج١',
      titleEn: 'c1',
      pages: [
        { id: 'p1', pageNumber: 1, textAr: '', textEn: '' },
        { id: 'p2', pageNumber: 2, textAr: '', textEn: '' },
      ],
    },
  ],
};

const progress = (over: Partial<ReadingProgress>): ReadingProgress => ({
  id: 'p',
  childId: 'child-a',
  itemType: 'book',
  itemId: 'book-a',
  currentChapterIndex: 0,
  currentPageIndex: 0,
  completed: false,
  favorite: false,
  lastReadAt: 0,
  ...over,
});

const attempt = (id: string, score: number, completedAt: number): QuizAttempt => ({
  id,
  childId: 'child-a',
  quizId: 'quiz-a',
  score,
  totalQuestions: 3,
  correctCount: 2,
  answers: {},
  pointsAwarded: 5,
  completedAt,
});

describe('buildWeeklyReport', () => {
  const report = buildWeeklyReport(
    {
      now: NOW,
      sessions: [
        session('s1', at(16, 9), 600), // today: 10 min
        session('s2', at(16, 9, 30), 300), // today again: +5 min
        session('s3', at(15, 23, 59), 120), // yesterday 23:59: 2 min (not today)
        session('s4', at(14, 0, 1), 60), // two days ago 00:01: 1 min
        session('s5', at(8, 12), 600), // previous week: 10 min
      ],
      attempts: [attempt('a1', 100, at(16, 8)), attempt('a2', 50, at(15, 8)), attempt('a0', 0, at(8, 8))],
      progress: [
        progress({ id: 'p1', itemType: 'book', itemId: 'book-a', completed: true, currentPageIndex: 9, lastReadAt: at(16, 9) }),
        progress({ id: 'p2', itemType: 'story', itemId: 'story-a', currentPageIndex: 1, lastReadAt: at(15, 9) }),
        progress({ id: 'p3', itemType: 'book', itemId: 'book-b', completed: true, lastReadAt: at(8, 9) }),
      ],
      books: [book],
      stories: [story],
    },
    'ar',
  );

  it('covers exactly 7 local days, oldest first, with zeros for empty days', () => {
    expect(report.days).toHaveLength(7);
    expect(report.days[6].key).toBe('2026-12-16');
    expect(report.days[0].key).toBe('2026-12-10');
    expect(report.days[3].minutes).toBe(0); // 13 Dec: no sessions, still a zero row
  });

  it('sums multiple sessions per day and respects local midnight', () => {
    expect(report.days[6].minutes).toBe(15);
    expect(report.days[5].minutes).toBe(2);
    expect(report.days[4].minutes).toBe(1);
  });

  it('compares with the previous week', () => {
    expect(report.totalMinutes).toBe(18);
    expect(report.previousTotalMinutes).toBe(10);
    expect(report.minutesDelta).toBe(8);
  });

  it('averages only this week quiz attempts', () => {
    expect(report.averageQuizScore).toBe(75);
  });

  it('counts completions per week and ranks top items', () => {
    expect(report.completedThisWeek).toBe(1);
    expect(report.completedPreviousWeek).toBe(1);
    expect(report.topItems[0]).toMatchObject({ title: 'كتاب أ', completed: true });
    expect(report.topItems.some((item) => item.title === 'قصة أ')).toBe(true);
  });

  it('is empty but well shaped for a brand-new child', () => {
    const empty = buildWeeklyReport(
      { now: NOW, sessions: [], attempts: [], progress: [], books: [], stories: [] },
      'en',
    );
    expect(empty.totalMinutes).toBe(0);
    expect(empty.averageQuizScore).toBeNull();
    expect(empty.topItems).toEqual([]);
    expect(empty.days.every((day) => day.minutes === 0)).toBe(true);
  });
});
