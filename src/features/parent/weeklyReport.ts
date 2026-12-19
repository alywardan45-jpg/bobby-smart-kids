import type { Book, Lang, LearningSession, QuizAttempt, ReadingProgress, Story } from '../../types/models';
import { addDays, localDayKey } from '../../utils/localDate';

export interface WeeklyReportDay {
  key: string;
  /** Short weekday label in the app language. */
  label: string;
  minutes: number;
}

export interface WeeklyReportTopItem {
  id: string;
  itemType: 'book' | 'story';
  title: string;
  page: number;
  total: number;
  completed: boolean;
}

export interface WeeklyReport {
  days: WeeklyReportDay[];
  totalMinutes: number;
  previousTotalMinutes: number;
  minutesDelta: number;
  topItems: WeeklyReportTopItem[];
  averageQuizScore: number | null;
  completedThisWeek: number;
  completedPreviousWeek: number;
}

export interface WeeklyReportInput {
  sessions: LearningSession[];
  attempts: QuizAttempt[];
  progress: ReadingProgress[];
  books: Book[];
  stories: Story[];
  now?: number;
}

const DAYS_IN_WEEK = 7;

const weekdayLabel = (key: string, lang: Lang): string => {
  const [year, month, day] = key.split('-').map(Number);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short' }).format(
    new Date(year, month - 1, day),
  );
};

/**
 * Last 7 calendar days (oldest first) vs the 7 days before them.
 * Days without data are zeros, never gaps. All day boundaries are local.
 */
export function buildWeeklyReport(input: WeeklyReportInput, lang: Lang): WeeklyReport {
  const today = localDayKey(input.now ?? Date.now());
  const weekKeys = Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(today, index - (DAYS_IN_WEEK - 1)));
  const previousKeys = new Set(
    Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(today, index - (DAYS_IN_WEEK * 2 - 1))),
  );
  const weekIndex = new Map(weekKeys.map((key, index) => [key, index]));
  const days: WeeklyReportDay[] = weekKeys.map((key) => ({
    key,
    label: weekdayLabel(key, lang),
    minutes: 0,
  }));

  let previousTotalMinutes = 0;
  for (const session of input.sessions) {
    const key = localDayKey(session.updatedAt);
    const minutes = Math.max(0, session.elapsedSeconds) / 60;
    const index = weekIndex.get(key);
    if (index !== undefined) days[index].minutes += minutes;
    else if (previousKeys.has(key)) previousTotalMinutes += minutes;
  }
  for (const day of days) day.minutes = Math.round(day.minutes);

  const totalMinutes = days.reduce((sum, day) => sum + day.minutes, 0);
  const inWeek = (timestamp: number) => weekIndex.has(localDayKey(timestamp));

  const averageQuizScore = (() => {
    const scores = input.attempts.filter((a) => inWeek(a.completedAt)).map((a) => a.score);
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  })();

  const completedThisWeek = input.progress.filter((p) => p.completed && inWeek(p.lastReadAt)).length;
  const completedPreviousWeek = input.progress.filter(
    (p) => p.completed && previousKeys.has(localDayKey(p.lastReadAt)),
  ).length;

  const topItems: WeeklyReportTopItem[] = input.progress
    .filter((p) => inWeek(p.lastReadAt))
    .map((p) => {
      const book = p.itemType === 'book' ? input.books.find((b) => b.id === p.itemId) : undefined;
      const story = p.itemType === 'story' ? input.stories.find((s) => s.id === p.itemId) : undefined;
      const total =
        p.itemType === 'book'
          ? book?.pagesCount ?? 1
          : story
            ? story.chapters.reduce((sum, chapter) => sum + chapter.pages.length, 0)
            : 1;
      const title = book
        ? lang === 'ar'
          ? book.titleAr
          : book.titleEn
        : story
          ? lang === 'ar'
            ? story.titleAr
            : story.titleEn
          : p.itemId;
      return {
        id: p.itemId,
        itemType: p.itemType,
        title,
        page: Math.min(p.currentPageIndex + 1, Math.max(1, total)),
        total: Math.max(1, total),
        completed: p.completed,
      };
    })
    .sort((a, b) => Number(b.completed) - Number(a.completed) || b.page - a.page)
    .slice(0, 3);

  return {
    days,
    totalMinutes,
    previousTotalMinutes: Math.round(previousTotalMinutes),
    minutesDelta: totalMinutes - Math.round(previousTotalMinutes),
    topItems,
    averageQuizScore,
    completedThisWeek,
    completedPreviousWeek,
  };
}
