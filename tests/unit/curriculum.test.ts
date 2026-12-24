import { describe, expect, it } from 'vitest';
import {
  canSeeModelAnswers,
  canSeeTeacherGuide,
  completeness,
  completionPercent,
  cumulativeGroups,
  emptyCurriculumState,
  gradeAttempt,
  isCumulativeUnlocked,
  isVisibleInMode,
  loadCurriculumState,
  normalizeIndex,
  normalizeLessons,
  placementQuestions,
  placementRecommendation,
  pointsOnce,
  recordAttempt,
  saveCurriculumState,
  strengthsWeaknesses,
  synthesizeQuiz,
  weeklySummary,
} from '../../src/features/curriculum/curriculumLogic';
import type { NormalizedQuestion } from '../../src/features/curriculum/types';

const makeQuestions = (n: number, skill = 'الحروف'): NormalizedQuestion[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `q${i + 1}`,
    promptAr: `سؤال ${i + 1}`,
    promptEn: `Question ${i + 1}`,
    optionsAr: ['صح', 'خطأ'],
    optionsEn: ['Right', 'Wrong'],
    correctIndex: 0,
    explanationAr: 'لأنها الإجابة الصحيحة',
    explanationEn: 'Because it is correct',
    skill,
  }));

const allCorrect = (qs: NormalizedQuestion[]) =>
  Object.fromEntries(qs.map((q) => [q.id, q.correctIndex]));
const allWrong = (qs: NormalizedQuestion[]) =>
  Object.fromEntries(qs.map((q) => [q.id, 1 - q.correctIndex]));

const rawLesson = (id: string, order: number, extra: Record<string, unknown> = {}) => ({
  id,
  grade: 'g1',
  subject: 'arabic',
  term: 1,
  unit: 'eg-g1-t1-ar-u1',
  unitTitleAr: 'أسرتي',
  order,
  titleAr: `درس ${order}`,
  titleEn: `Lesson ${order}`,
  child: {
    introAr: 'أهلًا!',
    sections: [{ headingAr: 'الشرح', bodyAr: 'نص الشرح', exampleAr: 'مثال' }],
  },
  teacherGuide: { objectivesAr: ['هدف'], stepsAr: ['خطوة'] },
  exercises: makeQuestions(2),
  quiz: makeQuestions(5),
  rewardPoints: 20,
  ...extra,
});

describe('curriculum normalisation (defensive shapes)', () => {
  it('normalises g1/kg grades, nested child/teacherGuide and quiz arrays', () => {
    const [lesson] = normalizeLessons([rawLesson('l1', 1)]);
    expect(lesson.grade).toBe('1');
    expect(lesson.term).toBe('1');
    expect(lesson.introAr).toBe('أهلًا!');
    expect(lesson.sections).toHaveLength(1);
    expect(lesson.teacherGuide?.objectivesAr).toEqual(['هدف']);
    expect(lesson.quiz).toHaveLength(5);
    expect(lesson.status).toBe('published');
  });

  it('accepts correctAnswer text and { questions } quiz objects', () => {
    const [lesson] = normalizeLessons([
      rawLesson('l1', 1, {
        quiz: {
          questions: [
            { id: 'a', questionAr: '؟', options: ['س', 'ص'], correctAnswer: 'ص', explanation: 'شرح' },
          ],
        },
      }),
    ]);
    expect(lesson.quiz[0].correctIndex).toBe(1);
    expect(lesson.quiz[0].explanationAr).toBe('شرح');
  });

  it('flattens the nested Egyptian index (units → lessons)', () => {
    const flat = normalizeIndex([
      {
        grade: 'kg1', term: 1, subject: 'arabic',
        units: [{
          id: 'u1', titleAr: 'المحور الأول', titleEn: 'Theme 1',
          lessons: [
            { id: 'a', titleAr: 'درس', titleEn: 'Lesson', status: 'complete' },
            { id: 'b', titleAr: 'يحتاج تحقق', titleEn: 'TBC', status: 'needs-verification' },
          ],
        }],
      },
    ]);
    expect(flat).toHaveLength(2);
    expect(flat[0]).toMatchObject({ grade: 'kg1', unit: 'u1', status: 'published', hasContent: true });
    expect(flat[1].status).toBe('planned');
  });
});

describe('cumulative unlock', () => {
  it('unlocks only after 3 covered lessons are completed', () => {
    const ids = ['l1', 'l2', 'l3'];
    expect(isCumulativeUnlocked(ids, [])).toBe(false);
    expect(isCumulativeUnlocked(ids, ['l1', 'l2'])).toBe(false);
    expect(isCumulativeUnlocked(ids, ['l1', 'l2', 'l3'])).toBe(true);
    expect(isCumulativeUnlocked(ids, ['other', 'l1', 'l2', 'l3'])).toBe(true);
  });

  it('groups lessons in threes and synthesises a covering quiz', () => {
    const lessons = normalizeLessons([1, 2, 3, 4, 5, 6, 7].map((n) => rawLesson(`l${n}`, n)));
    const groups = cumulativeGroups(lessons, 3);
    expect(groups).toHaveLength(2);
    const quiz = synthesizeQuiz('cum-1', 'تراكمي', 'Cumulative', groups[0]);
    expect(quiz?.lessonIds).toEqual(['l1', 'l2', 'l3']);
    expect(quiz?.questions.length).toBeGreaterThanOrEqual(6);
  });
});

describe('grading, grade recording and points-once', () => {
  const questions = makeQuestions(5);
  const input = (answers: Record<string, number>, now: number) => ({
    childId: 'child-1',
    kind: 'lesson-quiz' as const,
    refId: 'l1',
    titleAr: 'درس ١',
    grade: '1',
    subject: 'arabic',
    term: '1',
    unit: 'u1',
    questions,
    answers,
    rewardPoints: 20,
    now,
  });

  it('grades attempts and records date/score/completion', () => {
    const graded = gradeAttempt(questions, { ...allCorrect(questions), q5: 1 });
    expect(graded).toMatchObject({ correctCount: 4, totalQuestions: 5, score: 80 });

    const now = new Date('2026-12-24T10:00:00').getTime();
    const { state, attempt, points } = recordAttempt(emptyCurriculumState(), input(allCorrect(questions), now));
    expect(attempt).toMatchObject({ score: 100, date: '2026-12-24', pointsAwarded: 20 });
    expect(points).toBe(20);
    expect(state.completedLessons.l1.bestScore).toBe(100);
    expect(state.attempts).toHaveLength(1);
  });

  it('awards points only once per quiz, even on a better retry', () => {
    const first = recordAttempt(emptyCurriculumState(), input({ ...allCorrect(questions), q4: 1, q5: 1 }, 1000));
    expect(first.points).toBe(12); // 60% of 20
    const retry = recordAttempt(first.state, input(allCorrect(questions), 2000));
    expect(retry.attempt.score).toBe(100);
    expect(retry.points).toBe(0);
    expect(retry.state.completedLessons.l1.bestScore).toBe(100);
    expect(retry.state.attempts).toHaveLength(2);
  });

  it('a zero-score first attempt earns nothing but does not block later points', () => {
    const first = recordAttempt(emptyCurriculumState(), input(allWrong(questions), 1000));
    expect(first.points).toBe(0);
    const retry = recordAttempt(first.state, input(allCorrect(questions), 2000));
    expect(retry.points).toBe(20);
    expect(pointsOnce(retry.state.attempts, 'lesson-quiz', 'l1', 100, 20)).toBe(0);
    expect(pointsOnce(retry.state.attempts, 'cumulative', 'l1', 100, 20)).toBe(20);
  });

  it('persists per child in localStorage', () => {
    const { state } = recordAttempt(emptyCurriculumState(), input(allCorrect(questions), 1000));
    saveCurriculumState('child-xyz', state);
    const loaded = loadCurriculumState('child-xyz');
    expect(loaded.attempts).toHaveLength(1);
    expect(loaded.completedLessons.l1.bestScore).toBe(100);
    expect(loadCurriculumState('someone-else').attempts).toHaveLength(0);
    localStorage.removeItem('bobby.curriculum.child-xyz');
  });
});

describe('completeness', () => {
  it('compares index entries with real content per grade/subject/term', () => {
    const index = normalizeIndex([
      {
        grade: 'g1', term: 1, subject: 'arabic',
        units: [{
          id: 'u1', titleAr: 'أسرتي', titleEn: 'My Family',
          lessons: [
            { id: 'l1', titleAr: 'أ', titleEn: 'A', status: 'complete' },
            { id: 'l2', titleAr: 'ب', titleEn: 'B', status: 'index-only' },
            { id: 'l3', titleAr: 'ج', titleEn: 'C', status: 'needs-verification' },
            { id: 'l4', titleAr: 'د', titleEn: 'D', status: 'index-only' },
          ],
        }],
      },
    ]);
    const lessons = normalizeLessons([rawLesson('l1', 1), rawLesson('l2', 2)]);
    const { rows, overallPercent } = completeness(index, lessons);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ grade: '1', subject: 'arabic', term: '1', total: 4, withContent: 2, percent: 50 });
    expect(overallPercent).toBe(50);
    expect(completionPercent(3, 0)).toBe(0);
    expect(completionPercent(9, 4)).toBe(100);
  });
});

describe('mode separation', () => {
  it('never shows model answers to child/parent before submission', () => {
    expect(canSeeModelAnswers('child', false)).toBe(false);
    expect(canSeeModelAnswers('parent', false)).toBe(false);
    expect(canSeeModelAnswers('child', true)).toBe(true);
    expect(canSeeModelAnswers('teacher', false)).toBe(true);
    expect(canSeeModelAnswers('admin', false)).toBe(true);
  });

  it('teacher guide is teacher/admin only; drafts hidden from child/parent', () => {
    expect(canSeeTeacherGuide('child')).toBe(false);
    expect(canSeeTeacherGuide('parent')).toBe(false);
    expect(canSeeTeacherGuide('teacher')).toBe(true);
    const [draft] = normalizeLessons([rawLesson('l1', 1, { status: 'draft' })]);
    const [published] = normalizeLessons([rawLesson('l2', 2)]);
    expect(isVisibleInMode(draft, 'child')).toBe(false);
    expect(isVisibleInMode(draft, 'parent')).toBe(false);
    expect(isVisibleInMode(draft, 'teacher')).toBe(true);
    expect(isVisibleInMode(published, 'child')).toBe(true);
    // Local admin override can unpublish a published lesson for child mode.
    expect(isVisibleInMode(published, 'child', { l2: 'draft' })).toBe(false);
    expect(isVisibleInMode(draft, 'child', { l1: 'published' })).toBe(true);
  });
});

describe('placement, strengths and weekly summary', () => {
  it('recommends a start point from the placement score', () => {
    const lessons = normalizeLessons([1, 2, 3, 4, 5, 6].map((n) => rawLesson(`l${n}`, n)));
    expect(placementRecommendation('arabic', 30, lessons)).toMatchObject({ level: 'start', startLessonId: 'l1' });
    expect(placementRecommendation('arabic', 65, lessons).level).toBe('middle');
    expect(placementRecommendation('arabic', 95, lessons).level).toBe('advanced');
    const qs = placementQuestions('arabic', lessons, makeQuestions(8));
    expect(qs.length).toBeGreaterThanOrEqual(6);
    expect(qs.length).toBeLessThanOrEqual(8);
  });

  it('derives strengths/weaknesses and the weekly summary from attempts', () => {
    const now = Date.now();
    let state = emptyCurriculumState();
    const strong = makeQuestions(5, 'الحروف');
    const weak = makeQuestions(5, 'الجمع');
    state = recordAttempt(state, {
      childId: 'c', kind: 'lesson-quiz', refId: 'l1', titleAr: 'أ', grade: '1',
      subject: 'arabic', term: '1', unit: 'u1', questions: strong,
      answers: allCorrect(strong), rewardPoints: 20, now,
    }).state;
    state = recordAttempt(state, {
      childId: 'c', kind: 'lesson-quiz', refId: 'l2', titleAr: 'ب', grade: '1',
      subject: 'math', term: '1', unit: 'u1', questions: weak,
      answers: allWrong(weak), rewardPoints: 20, now,
    }).state;
    const { strengths, weaknesses, bySubject } = strengthsWeaknesses(state.attempts);
    expect(strengths.map((s) => s.key)).toContain('الحروف');
    expect(weaknesses.map((s) => s.key)).toContain('الجمع');
    expect(bySubject.find((s) => s.key === 'arabic')?.percent).toBe(100);
    const weekly = weeklySummary(state.attempts, now);
    expect(weekly).toMatchObject({ attempts: 2, lessonsCompleted: 2, averageScore: 50, pointsEarned: 20 });
  });
});
