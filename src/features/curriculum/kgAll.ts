/**
 * KG1 + KG2 Egyptian kindergarten curriculum — complete aggregation.
 * Arabic (تواصل), Math (كراس الرياضيات inside اكتشف), English (Connect),
 * both terms, four themes. 12 lessons per grade/subject/term.
 * Cumulative quiz (12Q) after every 3 lessons; unit quiz (10Q) per unit.
 * Loaded lazily by CurriculumView only when a KG grade is selected.
 */
import type { CurriculumLesson, CurriculumQuiz } from "./types";
import { KG1_ARABIC_T1_LESSONS } from "./kg1ArabicT1";
import { KG1_ARABIC_T2_LESSONS } from "./kg1ArabicT2";
import { KG2_ARABIC_T1_LESSONS } from "./kg2ArabicT1";
import { KG2_ARABIC_T2_LESSONS } from "./kg2ArabicT2";
import { KG1_MATH_T1_LESSONS } from "./kg1MathT1";
import { KG1_MATH_T2_LESSONS } from "./kg1MathT2";
import { KG2_MATH_T1_LESSONS } from "./kg2MathT1";
import { KG2_MATH_T2_LESSONS } from "./kg2MathT2";
import { KG1_ENGLISH_T1_LESSONS } from "./kg1EnglishT1";
import { KG1_ENGLISH_T2_LESSONS } from "./kg1EnglishT2";
import { KG2_ENGLISH_T1_LESSONS } from "./kg2EnglishT1";
import { KG2_ENGLISH_T2_LESSONS } from "./kg2EnglishT2";
import { buildCumulativeQuizzes, buildUnitQuiz } from "./grade1Builder";

export const ALL_KG_LESSONS: CurriculumLesson[] = [
  ...KG1_ARABIC_T1_LESSONS,
  ...KG1_ARABIC_T2_LESSONS,
  ...KG2_ARABIC_T1_LESSONS,
  ...KG2_ARABIC_T2_LESSONS,
  ...KG1_MATH_T1_LESSONS,
  ...KG1_MATH_T2_LESSONS,
  ...KG2_MATH_T1_LESSONS,
  ...KG2_MATH_T2_LESSONS,
  ...KG1_ENGLISH_T1_LESSONS,
  ...KG1_ENGLISH_T2_LESSONS,
  ...KG2_ENGLISH_T1_LESSONS,
  ...KG2_ENGLISH_T2_LESSONS,
];

const GRADES = ["kg1", "kg2"] as const;
const SUBJECTS = ["arabic", "math", "english"] as const;

const lessonsOf = (grade: string, subject: string, term: number): CurriculumLesson[] =>
  ALL_KG_LESSONS
    .filter((l) => l.grade === grade && l.subject === subject && Number(l.term) === term)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

const triples = (lessons: CurriculumLesson[]): CurriculumLesson[][] => {
  const groups: CurriculumLesson[][] = [];
  for (let i = 0; i + 3 <= lessons.length; i += 3) groups.push(lessons.slice(i, i + 3));
  return groups;
};

export const KG_CUMULATIVE_QUIZZES: CurriculumQuiz[] = GRADES.flatMap((grade) =>
  SUBJECTS.flatMap((subject) =>
    ([1, 2] as const).flatMap((term) =>
      buildCumulativeQuizzes(subject, term, triples(lessonsOf(grade, subject, term)), 0, grade),
    ),
  ),
);

export const KG_UNIT_QUIZZES: CurriculumQuiz[] = GRADES.flatMap((grade) =>
  SUBJECTS.flatMap((subject) =>
    ([1, 2] as const).flatMap((term) => {
      const byUnit = new Map<string, CurriculumLesson[]>();
      for (const lesson of lessonsOf(grade, subject, term)) {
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
          grade,
        ),
      );
    }),
  ),
);
