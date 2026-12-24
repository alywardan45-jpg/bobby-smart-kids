import { describe, expect, it } from 'vitest';
import {
  ALL_CUMULATIVE_QUIZZES,
  ALL_GRADE1_LESSONS,
  ALL_UNIT_QUIZZES,
} from '../../src/features/curriculum/grade1All';
import { CURRICULUM_INDEX } from '../../src/features/curriculum/curriculumIndex';
import { completeness, normalizeIndex, normalizeLessons } from '../../src/features/curriculum/curriculumLogic';

const GUIDE_FIELDS = [
  'objectivesAr', 'outcomesAr', 'skillsAr', 'prerequisitesAr', 'hookAr',
  'teachingStepsAr', 'solvedExamplesAr', 'dailyLifeAr', 'oralQuestionsAr',
  'classActivitiesAr', 'commonMistakesAr', 'remediationAr', 'summaryAr',
  'homeworkAr', 'extraExercisesAr', 'modelAnswersAr',
] as const;

describe('Grade 1 Egyptian curriculum — complete both terms', () => {
  it('has 81 lessons: Arabic 15+9, Math 15+15, English 15+12', () => {
    expect(ALL_GRADE1_LESSONS).toHaveLength(81);
    const count = (subject: string, term: number) =>
      ALL_GRADE1_LESSONS.filter((l) => l.subject === subject && Number(l.term) === term).length;
    expect(count('arabic', 1)).toBe(15);
    expect(count('arabic', 2)).toBe(9);
    expect(count('math', 1)).toBe(15);
    expect(count('math', 2)).toBe(15);
    expect(count('english', 1)).toBe(15);
    expect(count('english', 2)).toBe(12);
    const ids = ALL_GRADE1_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every lesson has explanation-first sections, full teacher guide, 6 exercises, 6 quiz questions', () => {
    for (const lesson of ALL_GRADE1_LESSONS) {
      expect(lesson.child?.introAr, lesson.id).toBeTruthy();
      expect(lesson.child?.sections?.length, lesson.id).toBeGreaterThanOrEqual(3);
      for (const field of GUIDE_FIELDS) {
        const guide = typeof lesson.teacherGuide === 'object' ? lesson.teacherGuide : undefined;
        const value = guide?.[field];
        expect(value, `${lesson.id} ${field}`).toBeTruthy();
        if (Array.isArray(value)) expect(value.length, `${lesson.id} ${field}`).toBeGreaterThan(0);
      }
      expect(lesson.exercises, lesson.id).toHaveLength(6);
      expect(Array.isArray(lesson.quiz) ? lesson.quiz : [], lesson.id).toHaveLength(6);
      for (const q of [...(lesson.exercises ?? []), ...(Array.isArray(lesson.quiz) ? lesson.quiz : [])]) {
        expect(q.optionsAr?.length, q.id).toBeGreaterThanOrEqual(2);
        expect(q.correctIndex, q.id).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex, q.id).toBeLessThan(q.optionsAr?.length ?? 0);
        expect(q.explanationAr, q.id).toBeTruthy();
      }
    }
  });

  it('Arabic Term 1 covers all 28 letters', () => {
    const text = ALL_GRADE1_LESSONS
      .filter((l) => l.subject === 'arabic' && Number(l.term) === 1)
      .map((l) => JSON.stringify(l))
      .join(' ');
    for (const letter of 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي') {
      expect(text.includes(letter), letter).toBe(true);
    }
  });

  it('cumulative quiz (12Q) after every 3 lessons and unit quiz (10Q) per unit', () => {
    expect(ALL_CUMULATIVE_QUIZZES).toHaveLength(27);
    for (const quiz of ALL_CUMULATIVE_QUIZZES) {
      expect(quiz.questions, quiz.id).toHaveLength(12);
      expect(quiz.lessonIds, quiz.id).toHaveLength(3);
    }
    expect(ALL_UNIT_QUIZZES).toHaveLength(36);
    for (const quiz of ALL_UNIT_QUIZZES) {
      expect(quiz.questions, quiz.id).toHaveLength(10);
    }
  });

  it('index marks all Grade 1 lessons complete and matches content ids', () => {
    const g1 = CURRICULUM_INDEX.filter((e) => e.grade === 'g1');
    expect(g1).toHaveLength(6);
    const indexLessons = g1.flatMap((e) => e.units.flatMap((u) => u.lessons));
    expect(indexLessons).toHaveLength(81);
    expect(indexLessons.every((l) => l.status === 'complete')).toBe(true);
    expect(new Set(indexLessons.map((l) => l.id))).toEqual(
      new Set(ALL_GRADE1_LESSONS.map((l) => l.id)),
    );
    const { rows } = completeness(normalizeIndex(CURRICULUM_INDEX), normalizeLessons(ALL_GRADE1_LESSONS));
    for (const row of rows.filter((r) => r.grade === '1')) {
      expect(row.percent, `${row.subject} t${row.term}`).toBe(100);
    }
  });
});
