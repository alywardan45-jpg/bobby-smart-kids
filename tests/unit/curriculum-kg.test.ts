import { describe, expect, it } from 'vitest';
import {
  ALL_KG_LESSONS,
  KG_CUMULATIVE_QUIZZES,
  KG_UNIT_QUIZZES,
} from '../../src/features/curriculum/kgAll';
import { CURRICULUM_INDEX } from '../../src/features/curriculum/curriculumIndex';

const GUIDE_FIELDS = [
  'objectivesAr', 'outcomesAr', 'skillsAr', 'prerequisitesAr', 'hookAr',
  'teachingStepsAr', 'solvedExamplesAr', 'dailyLifeAr', 'oralQuestionsAr',
  'classActivitiesAr', 'commonMistakesAr', 'remediationAr', 'summaryAr',
  'homeworkAr', 'extraExercisesAr', 'modelAnswersAr',
] as const;

describe('KG1 + KG2 Egyptian kindergarten curriculum', () => {
  it('has 144 lessons: 12 per grade/subject/term', () => {
    expect(ALL_KG_LESSONS).toHaveLength(144);
    for (const grade of ['kg1', 'kg2']) {
      for (const subject of ['arabic', 'math', 'english']) {
        for (const term of [1, 2]) {
          expect(
            ALL_KG_LESSONS.filter(
              (l) => l.grade === grade && l.subject === subject && Number(l.term) === term,
            ),
            `${grade} ${subject} t${term}`,
          ).toHaveLength(12);
        }
      }
    }
    const ids = ALL_KG_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every lesson: Bobby explanation-first, teacher guide, 6 exercises, 6 pictured quiz questions', () => {
    for (const lesson of ALL_KG_LESSONS) {
      expect(lesson.child?.introAr, lesson.id).toBeTruthy();
      expect(lesson.child?.sections?.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.child?.keywordsAr?.length, lesson.id).toBeGreaterThanOrEqual(4);
      for (const field of GUIDE_FIELDS) {
        const guide = typeof lesson.teacherGuide === 'object' ? lesson.teacherGuide : undefined;
        const value = guide?.[field];
        expect(value, `${lesson.id} ${field}`).toBeTruthy();
        if (Array.isArray(value)) expect(value.length, `${lesson.id} ${field}`).toBeGreaterThan(0);
      }
      expect(lesson.exercises, lesson.id).toHaveLength(6);
      expect(Array.isArray(lesson.quiz) ? lesson.quiz : [], lesson.id).toHaveLength(6);
      for (const q of [...(lesson.exercises ?? []), ...(Array.isArray(lesson.quiz) ? lesson.quiz : [])]) {
        expect(q.optionsAr?.length, q.id).toBe(3);
        expect(q.correctIndex, q.id).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex, q.id).toBeLessThan(3);
        expect(q.explanationAr, q.id).toBeTruthy();
      }
    }
  });

  it('Arabic covers all 28 letters across KG1', () => {
    const text = ALL_KG_LESSONS
      .filter((l) => l.grade === 'kg1' && l.subject === 'arabic')
      .map((l) => JSON.stringify(l))
      .join(' ');
    for (const letter of 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي') {
      expect(text.includes(letter), letter).toBe(true);
    }
  });

  it('cumulative quiz (12Q) after every 3 lessons; unit quiz (10Q) per unit', () => {
    expect(KG_CUMULATIVE_QUIZZES).toHaveLength(48);
    for (const quiz of KG_CUMULATIVE_QUIZZES) {
      expect(quiz.questions, quiz.id).toHaveLength(12);
      expect(quiz.lessonIds, quiz.id).toHaveLength(3);
    }
    // Arabic/Math: 2 theme-units per term; English: 4 units per term.
    expect(KG_UNIT_QUIZZES).toHaveLength(32);
    for (const quiz of KG_UNIT_QUIZZES) {
      expect(quiz.questions, quiz.id).toHaveLength(10);
    }
  });

  it('index marks all KG lessons complete and matches content ids', () => {
    const kg = CURRICULUM_INDEX.filter((e) => e.grade === 'kg1' || e.grade === 'kg2');
    expect(kg).toHaveLength(12);
    const indexLessons = kg.flatMap((e) => e.units.flatMap((u) => u.lessons));
    expect(indexLessons).toHaveLength(144);
    expect(indexLessons.every((l) => l.status === 'complete')).toBe(true);
    const contentIds = new Set(ALL_KG_LESSONS.map((l) => l.id));
    expect(indexLessons.every((l) => contentIds.has(l.id))).toBe(true);
  });
});
