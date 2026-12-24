// NOTE: the standalone «الدروس التعليمية» UI section was removed (2026-12-24);
// this data is retained only as the question bank reused by Bobby's Adventures
// stages (see adventuresData stage.lessonId). Do not re-add a lessons route.
import { arabicLessons } from './lessonsArabic';
import { mathLessons } from './lessonsMath';
import type { Lesson, LessonGrade, LessonSubject } from './types';

export * from './types';

export const ALL_LESSONS: Lesson[] = [...arabicLessons, ...mathLessons];

export function lessonsFor(subject: LessonSubject, grade: LessonGrade): Lesson[] {
  return ALL_LESSONS.filter((l) => l.subject === subject && l.grade === grade);
}

// --- Completion tracking -------------------------------------------------
// Stored per child in localStorage (same pattern as speech/auto-read prefs
// in the app store); points themselves go through the rewards engine so
// level/streak stay consistent with quizzes and games.

export interface LessonCompletion {
  score: number; // 0-100
  pointsAwarded: number;
  completedAt: number;
}

export type LessonCompletions = Record<string, LessonCompletion>;

const storageKey = (childId: string) => `bobby.lessons.completed.${childId}`;

export function loadLessonCompletions(childId: string | undefined): LessonCompletions {
  if (!childId) return {};
  try {
    const raw = localStorage.getItem(storageKey(childId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as LessonCompletions) : {};
  } catch {
    return {};
  }
}

export function saveLessonCompletion(
  childId: string,
  lessonId: string,
  completion: LessonCompletion,
): LessonCompletions {
  const all = loadLessonCompletions(childId);
  const previous = all[lessonId];
  // Keep the best score; points are only ever awarded once (first pass).
  all[lessonId] = {
    score: Math.max(previous?.score ?? 0, completion.score),
    pointsAwarded: (previous?.pointsAwarded ?? 0) + completion.pointsAwarded,
    completedAt: completion.completedAt,
  };
  try {
    localStorage.setItem(storageKey(childId), JSON.stringify(all));
  } catch {
    /* private mode: completion stays in memory for this session */
  }
  return all;
}
