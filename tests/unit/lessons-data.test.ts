import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, LESSON_GRADES, LESSON_SUBJECTS, lessonsFor } from '../../src/features/lessons/lessonsData';

describe('lessons data (question bank reused by adventures)', () => {
  it('has at least 2 lessons per subject per grade (pre..6)', () => {
    for (const subject of LESSON_SUBJECTS) {
      for (const grade of LESSON_GRADES) {
        expect(lessonsFor(subject.id, grade.id).length, `${subject.id}/${grade.id}`).toBeGreaterThanOrEqual(2);
      }
    }
    expect(ALL_LESSONS.length).toBeGreaterThanOrEqual(28);
  });

  it('has unique lesson and question ids', () => {
    const lessonIds = ALL_LESSONS.map((l) => l.id);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
    const questionIds = ALL_LESSONS.flatMap((l) => l.questions.map((q) => q.id));
    expect(new Set(questionIds).size).toBe(questionIds.length);
  });

  it('every lesson has sections and valid practice questions', () => {
    for (const lesson of ALL_LESSONS) {
      expect(lesson.sections.length, lesson.id).toBeGreaterThanOrEqual(2);
      expect(lesson.questions.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.rewardPoints, lesson.id).toBeGreaterThan(0);
      for (const q of lesson.questions) {
        expect(q.optionsAr.length, q.id).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex, q.id).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex, q.id).toBeLessThan(q.optionsAr.length);
        if (q.optionsEn) expect(q.optionsEn.length, q.id).toBe(q.optionsAr.length);
        expect(new Set(q.optionsAr).size, q.id).toBe(q.optionsAr.length);
      }
    }
  });
});
