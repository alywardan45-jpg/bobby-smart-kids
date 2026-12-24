/**
 * Grade 1 Egyptian curriculum — complete aggregation (Phase 2).
 * Phase 1 lessons (grade1Content.ts: T1 unit 1, 3 lessons/subject) plus
 * all remaining units of Term 1 and Term 2 for Arabic, Math and English.
 * Cumulative quizzes: Phase 1's hand-written quiz covers the first triple
 * of each Term 1 subject; builder-generated 12-question quizzes cover every
 * later consecutive triple. Unit quizzes (10 questions) are generated for
 * every unit from its lessons' quiz questions.
 */
import type { CurriculumLesson, CurriculumQuiz } from "./types";
import { CUMULATIVE_QUIZZES, GRADE1_LESSONS } from "./grade1Content";
import { GRADE1_ARABIC_T1_LESSONS } from "./grade1ArabicT1";
import { GRADE1_ARABIC_T2_LESSONS } from "./grade1ArabicT2";
import { GRADE1_MATH_T1_LESSONS } from "./grade1MathT1";
import { GRADE1_MATH_T2_LESSONS } from "./grade1MathT2";
import { GRADE1_ENGLISH_T1_LESSONS } from "./grade1EnglishT1";
import { GRADE1_ENGLISH_T2_LESSONS } from "./grade1EnglishT2";
import { buildCumulativeQuizzes, buildUnitQuiz } from "./grade1Builder";

export const ALL_GRADE1_LESSONS: CurriculumLesson[] = [
  ...GRADE1_LESSONS,
  ...GRADE1_ARABIC_T1_LESSONS,
  ...GRADE1_ARABIC_T2_LESSONS,
  ...GRADE1_MATH_T1_LESSONS,
  ...GRADE1_MATH_T2_LESSONS,
  ...GRADE1_ENGLISH_T1_LESSONS,
  ...GRADE1_ENGLISH_T2_LESSONS,
];

const SUBJECTS = ["arabic", "math", "english"] as const;

const lessonsOf = (subject: string, term: number): CurriculumLesson[] =>
  ALL_GRADE1_LESSONS
    .filter((l) => l.subject === subject && Number(l.term) === term)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

const triples = (lessons: CurriculumLesson[]): CurriculumLesson[][] => {
  const groups: CurriculumLesson[][] = [];
  for (let i = 0; i + 3 <= lessons.length; i += 3) groups.push(lessons.slice(i, i + 3));
  return groups;
};

export const ALL_CUMULATIVE_QUIZZES: CurriculumQuiz[] = [
  ...CUMULATIVE_QUIZZES,
  ...SUBJECTS.flatMap((subject) =>
    ([1, 2] as const).flatMap((term) => {
      const groups = triples(lessonsOf(subject, term));
      // Term 1 first triple already has Phase 1's hand-written quiz.
      return term === 1
        ? buildCumulativeQuizzes(subject, term, groups.slice(1), 1)
        : buildCumulativeQuizzes(subject, term, groups);
    }),
  ),
];

export const ALL_UNIT_QUIZZES: CurriculumQuiz[] = SUBJECTS.flatMap((subject) =>
  ([1, 2] as const).flatMap((term) => {
    const byUnit = new Map<string, CurriculumLesson[]>();
    for (const lesson of lessonsOf(subject, term)) {
      const unitId = String(lesson.unitId ?? lesson.unit ?? "");
      byUnit.set(unitId, [...(byUnit.get(unitId) ?? []), lesson]);
    }
    return [...byUnit.entries()].map(([unitId, lessons]) =>
      buildUnitQuiz(
        unitId,
        String(lessons[0]?.unitTitleAr ?? unitId),
        String(lessons[0]?.unitTitleEn ?? lessons[0]?.unitTitleAr ?? unitId),
        term,
        subject,
        lessons,
      ),
    );
  }),
);
